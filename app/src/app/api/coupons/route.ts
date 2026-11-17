import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import { stripe } from "@/server/services/stripe";
import { ApiError } from "@/common/models/api/ApiError";
import logger from "@/server/utils/log";
import { z } from "zod";

const createCouponSchema = z
    .object({
        name: z.string().min(1, "Coupon name is required"),
        couponCode: z.string().optional(),
        couponType: z.enum(["percentage_off", "amount_off"]),
        discount: z.number().positive("Discount must be positive"),
        duration: z.enum(["once", "forever", "custom"]),
        redemptionLimit: z
            .number()
            .positive("Redemption limit must be positive")
            .optional(),
    })
    .refine(
        (data) => {
            // If duration is custom, redemptionLimit is required
            if (data.duration === "custom" && !data.redemptionLimit) {
                return false;
            }
            return true;
        },
        {
            message: "Redemption limit is required when duration is custom",
            path: ["redemptionLimit"],
        },
    );

export const coupons = {
    // GET /api/coupons - List all coupons with pagination
    GET: route<never, "startingAfter" | "endingBefore">(
        {
            auth: "required",
            searchParams: z.object({
                startingAfter: z.string().optional(),
                endingBefore: z.string().optional(),
            }),
        },
        async function ({ user, searchParams }) {
            if (!isSuperAdmin(user)) {
                logger.warn("Unauthorized coupon access attempt", {
                    userEmail: user.email,
                    userId: user.id,
                    endpoint: "getCoupons",
                    timestamp: new Date().toISOString(),
                });

                throw new ApiError({
                    status: 403,
                    message: "Access denied. Super-admin privileges required.",
                });
            }

            try {
                const startingAfter = (searchParams as Record<string, string>)
                    ?.startingAfter;
                const endingBefore = (searchParams as Record<string, string>)
                    ?.endingBefore;

                const promotionCodes = await stripe.promotionCodes.list({
                    limit: 20,
                    ...(startingAfter && { starting_after: startingAfter }),
                    ...(endingBefore && { ending_before: endingBefore }),
                });

                logger.info("Super-admin coupons access", {
                    userEmail: user.email,
                    endpoint: "getCoupons",
                    couponCount: promotionCodes.data.length,
                    startingAfter,
                    endingBefore,
                    timestamp: new Date().toISOString(),
                });

                return {
                    coupons: promotionCodes.data,
                    pagination: {
                        hasMore: endingBefore ? true : promotionCodes.has_more,
                        hasPrevious: startingAfter
                            ? true
                            : endingBefore
                              ? promotionCodes.has_more
                              : false,
                    },
                };
            } catch (error) {
                logger.error("Error fetching coupons", {
                    error,
                    userEmail: user.email,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to fetch coupons",
                });
            }
        },
    ),

    // POST /api/coupons - Create a new coupon
    POST: route<typeof createCouponSchema>(
        {
            auth: "required",
            body: createCouponSchema,
        },
        async function ({ user, body }) {
            if (!isSuperAdmin(user)) {
                logger.warn("Unauthorized coupon creation attempt", {
                    userEmail: user.email,
                    userId: user.id,
                    endpoint: "createCoupon",
                    timestamp: new Date().toISOString(),
                });

                throw new ApiError({
                    status: 403,
                    message: "Access denied. Super-admin privileges required.",
                });
            }

            try {
                const couponData: {
                    name: string;
                    duration: "once" | "forever";
                    max_redemptions?: number;
                    percent_off?: number;
                    amount_off?: number;
                    currency?: string;
                } = {
                    name: body.name,
                    duration:
                        body.duration === "custom" ? "forever" : body.duration,
                };

                // Handle custom redemption limit
                if (body.duration === "custom" && body.redemptionLimit) {
                    couponData.max_redemptions = body.redemptionLimit;
                }

                if (body.couponType === "percentage_off") {
                    couponData.percent_off = body.discount;
                } else {
                    couponData.amount_off = Math.round(body.discount * 100); // Convert to cents
                    couponData.currency = "usd";
                }

                const coupon = await stripe.coupons.create(couponData);

                logger.info("Coupon created successfully", {
                    userEmail: user.email,
                    couponId: coupon.id,
                    couponName: coupon.name,
                    timestamp: new Date().toISOString(),
                });

                // Create promotion code with optional custom code
                const promotionCodeData: {
                    coupon: string;
                    code?: string;
                } = {
                    coupon: coupon.id,
                };

                if (body.couponCode && body.couponCode.trim()) {
                    promotionCodeData.code = body.couponCode
                        .trim()
                        .toUpperCase();
                }

                const promotionCode =
                    await stripe.promotionCodes.create(promotionCodeData);

                return { promotionCode };
            } catch (error) {
                logger.error("Error creating coupon", {
                    error,
                    userEmail: user.email,
                    couponData: body,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to create coupon",
                });
            }
        },
    ),
};

export const GET = coupons.GET;
export const POST = coupons.POST;
