import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import { stripe } from "@/server/services/stripe";
import { ApiError } from "@/common/models/api/ApiError";
import logger from "@/server/utils/log";
import { z } from "zod";

const updateCouponSchema = z.object({
    active: z.boolean(),
});

export const coupons = {
    // PATCH /api/coupons/[id] - Update coupon active status
    PATCH: route<typeof updateCouponSchema, "id">(
        {
            auth: "required",
            body: updateCouponSchema,
        },
        async function ({ user, params, body }) {
            if (!isSuperAdmin(user)) {
                logger.warn("Unauthorized coupon update attempt", {
                    userEmail: user.email,
                    userId: user.id,
                    endpoint: "updateCoupon",
                    couponId: params.id,
                    active: body.active,
                    timestamp: new Date().toISOString(),
                });

                throw new ApiError({
                    status: 403,
                    message: "Access denied. Super-admin privileges required.",
                });
            }

            try {
                const updatedCoupon = await stripe.promotionCodes.update(
                    params.id,
                    {
                        active: body.active,
                    },
                );

                logger.info("Coupon status updated successfully", {
                    userEmail: user.email,
                    couponId: params.id,
                    active: body.active,
                    timestamp: new Date().toISOString(),
                });

                return { updatedCoupon };
            } catch (error) {
                logger.error("Error updating coupon status", {
                    error,
                    userEmail: user.email,
                    couponId: params.id,
                    active: body.active,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to update coupon status",
                });
            }
        },
    ),
};

export const PATCH = coupons.PATCH;
