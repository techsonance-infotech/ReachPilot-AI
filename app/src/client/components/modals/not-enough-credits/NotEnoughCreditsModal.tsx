"use client";

import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import {
  FiArrowUpCircle,
  FiArrowUpRight,
  FiLinkedin,
  FiUsers,
} from "react-icons/fi";
import {
  FireIcon,
  PaperAirplaneIcon,
  RocketLaunchIcon,
} from "@heroicons/react/24/outline";
import { CiUser } from "react-icons/ci";
import { IoVideocamOutline } from "react-icons/io5";
import { TbUserSearch } from "react-icons/tb";
import { LuSearch } from "react-icons/lu";

import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { MdOutlineMailOutline } from "react-icons/md";
import { CreditRequirement, CreditType } from "@/client/hooks/useHasCredits";
import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { PurchaseCreditsForm } from "@/client/components/forms/subscriptions/PurchaseCreditsForm";
import { useRouter } from "next/navigation";
import { PurchaseCreditsFormValues } from "@/client/components/forms/subscriptions/PurchaseCreditsForm";
import { usePurchaseCredits } from "@/client/api/mutations/subscription";
import { useUser } from "@/client/hooks/useUser";
import { subscriptionCreditProductsApi } from "@/client/api/query-keys/subscriptionCreditProducts";
import { Spinner } from "../../ui/spinner";
import { cn } from "@/client/utils/cn";
import { Link } from "../../ui/link";
import { Text } from "@/client/components/ui/text";
import { Dialog, DialogContent, DialogHeader } from "../../ui/dialog";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";

export type NotEnoughCreditsModalProps = {
  title?: string;
  creditRequirements?: CreditRequirement[];
  subscription?: SubscriptionWithUsage;
};

export function NotEnoughCreditsModal({
  title = "You haven't enough credits",
  creditRequirements = [],
  subscription,
}: NotEnoughCreditsModalProps) {
  const { close } = useModal();
  const router = useRouter();

  const { data: activePlan, isLoading: activePlanLoading } = useQuery({
    ...subscriptionApi.current,
    enabled: !subscription,
  });
  const sub = subscription || activePlan;

  const { canManageBilling } = useUser();

  const { data: subscriptionCreditProducts } = useQuery(
    subscriptionCreditProductsApi.all,
  );

  const { mutateAsync: purchaseCredits } = usePurchaseCredits();

  const onSubmitPurchaseCreditsForm = async (
    values: PurchaseCreditsFormValues,
  ) => {
    const response = await purchaseCredits(
      Object.entries(values)
        .filter(([_, value]) => Number(value) > 0)
        .map(([key, value]) => {
          const subscriptionCreditProduct = subscriptionCreditProducts?.find(
            (product) => product.internal_name === key,
          )!;

          return {
            subscriptionCreditProductId: subscriptionCreditProduct.id,
            unitAmount: Number(value),
          };
        }),
    );

    router.push(response.checkout_session_url);
  };

  const getCreditIcon = (type: CreditType) => {
    switch (type) {
      case "workspace_credits":
        return { icon: FiUsers, color: "purple.400" };
      case "seat_credits":
        return { icon: CiUser, color: "purple.400" };
      case "email_credits":
        return { icon: MdOutlineMailOutline, color: "blue.400" };
      case "campaign_credits":
        return { icon: PaperAirplaneIcon, color: "blue.400" };
      case "lead_search_credits":
        return { icon: LuSearch, color: "yellow.300" };
      case "lead_enrichment_credits":
        return { icon: RocketLaunchIcon, color: "yellow.300" };
      case "video_credits":
        return { icon: IoVideocamOutline, color: "blue.400" };
      case "customer_fit_credits":
        return { icon: TbUserSearch, color: "purple.400" };
      case "email_warmup_credits":
        return { icon: FireIcon, color: "yellow.300" };
      case "linkedin_credits":
        return { icon: FiLinkedin, color: "blue.400" };
      default:
        return { icon: FiArrowUpCircle, color: "green.400" };
    }
  };

  const formatCreditName = (type: CreditType) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const initialValues = subscriptionCreditProducts?.reduce(
    (acc: Record<string, string>, product) => {
      acc[product.internal_name] = "0";
      return acc;
    },
    {},
  );

  const onClose = (open: boolean) => {
    if (!open) {
      close();
    }
  };

  return (
    <Dialog defaultOpen onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-col items-center">
            <div className="mb-1 rounded-full bg-[#0f2b23] p-2.5">
              <FiArrowUpCircle className="h-6 w-6 text-green-500" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-yellow-200 to-yellow-400 bg-clip-text text-center text-xl font-bold text-transparent">
            {title}
          </div>
          <Text className="mt-2 text-center text-sm text-gray-400">
            Upgrade your plan to unlock more features and capabilities
          </Text>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {activePlanLoading ? (
            <Spinner size="xl" className="self-center" />
          ) : sub && sub?.pricing_plan ? (
            <>
              {creditRequirements.length > 0 && (
                <div className="mb-4 rounded-lg border border-solid border-[#2d2e30] bg-[#1d1e20] p-4">
                  <Text className="text-md mb-3 block font-bold text-white">
                    Credit Requirements
                  </Text>
                  <div className="flex flex-col gap-3">
                    {creditRequirements.map((requirement, index) => {
                      const { icon: Icon, color } = getCreditIcon(
                        requirement.type,
                      );
                      const currentCredits =
                        sub.credits[requirement.type] -
                        sub.usage[requirement.type];
                      const hasEnough = currentCredits >= requirement.amount;
                      const missingCredits = hasEnough
                        ? 0
                        : requirement.amount - currentCredits;
                      const percentAvailable = hasEnough
                        ? 100
                        : (currentCredits / requirement.amount) * 100;

                      return (
                        <div
                          key={index}
                          className={cn(
                            "rounded-md border border-red-700 bg-[rgba(239,68,68,0.1)] p-3",
                            {
                              "border-green-700 bg-[rgba(0,0,0,0.16)]":
                                hasEnough,
                            },
                          )}>
                          <div className="mb-2 flex items-center gap-2">
                            <Icon className="h-5 w-5" style={{ color }} />
                            <Text className="flex-1 font-semibold">
                              {formatCreditName(requirement.type)}
                            </Text>
                            <Badge
                              variant="secondary"
                              className={cn(
                                "bg-red-300/10 text-red-500 hover:bg-red-300/15",
                                {
                                  "bg-green-500/10 text-green-500 hover:bg-green-500/10":
                                    hasEnough,
                                },
                              )}>
                              {hasEnough
                                ? "Available"
                                : `${missingCredits} missing`}
                            </Badge>
                          </div>

                          <div className="mb-1 flex items-center gap-2">
                            <Text className="text-sm text-gray-400">
                              {currentCredits} available / {requirement.amount}{" "}
                              needed
                            </Text>
                          </div>

                          <div className="relative h-2 w-full rounded-full bg-white/10">
                            <div
                              className={cn("absolute h-full rounded-full", {
                                "bg-green-500": hasEnough,
                                "bg-red-500": !hasEnough,
                              })}
                              style={{
                                width: `${percentAvailable}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="mb-4 flex-1 rounded-lg border border-solid border-[#224e3c] bg-[#17282d] p-4">
                <Text className="mb-3 block font-bold text-green-200">
                  Current Plan: {sub?.pricing_plan?.plan_name}
                </Text>

                <div className="mb-3 h-px w-full bg-white/15" />

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <FiUsers className="h-5 w-5 text-purple-400" />
                    <Text className="flex-1 font-medium">
                      Workspace Credits
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.workspace_credits -
                        sub.usage.workspace_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.workspace_credits}</span>
                      </Text>
                    </Text>
                  </div>

                  <div className="flex items-center gap-2">
                    <PaperAirplaneIcon className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">Campaign Credits</Text>
                    <Text className="font-semibold">
                      {sub.credits.campaign_credits -
                        sub.usage.campaign_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.campaign_credits}</span>
                      </Text>
                    </Text>
                  </div>

                  <div className="flex items-center gap-2">
                    <LuSearch className="h-5 w-5 text-yellow-300" />
                    <Text className="flex-1 font-medium">Search Credits</Text>
                    <Text className="font-semibold">
                      {sub.credits.lead_search_credits -
                        sub.usage.lead_search_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.lead_search_credits}</span>
                      </Text>
                    </Text>
                  </div>

                  <div className="flex items-center gap-2">
                    <MdOutlineMailOutline className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">Email Credits</Text>
                    <Text className="font-semibold">
                      {sub.credits.email_credits - sub.usage.email_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.email_credits}</span>
                      </Text>
                    </Text>
                  </div>

                  <div className="flex items-center gap-2">
                    <CiUser className="h-5 w-5 text-purple-400" />
                    <Text className="flex-1 font-medium">Seat Credits</Text>
                    <Text className="font-semibold">
                      {sub.credits.seat_credits - sub.usage.seat_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.seat_credits}</span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <RocketLaunchIcon className="h-5 w-5 text-yellow-300" />
                    <Text className="flex-1 font-medium">
                      Lead Enrichment Credits
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.lead_enrichment_credits -
                        sub.usage.lead_enrichment_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.lead_enrichment_credits}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <IoVideocamOutline className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">Video Credits</Text>
                    <Text className="font-semibold">
                      {sub.credits.video_credits - sub.usage.video_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.video_credits}</span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <TbUserSearch className="h-5 w-5 text-purple-400" />
                    <Text className="flex-1 font-medium">
                      Customer Fit Credits
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.customer_fit_credits -
                        sub.usage.customer_fit_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.customer_fit_credits}</span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FireIcon className="h-5 w-5 text-yellow-300" />
                    <Text className="flex-1 font-medium">
                      Email Warmup Credits
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.email_warmup_credits -
                        sub.usage.email_warmup_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.email_warmup_credits}</span>
                      </Text>
                    </Text>
                  </div>

                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">LinkedIn Credits</Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_credits -
                        sub.usage.linkedin_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.linkedin_credits}</span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Campaigns
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_campaigns -
                        sub.usage.linkedin_campaigns}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_campaigns || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">LinkedIn Seats</Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_seats - sub.usage.linkedin_seats}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>/{sub?.pricing_plan?.linkedin_seats || 0}</span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Connects/day
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_connects_per_day -
                        sub.usage.linkedin_connects_per_day}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_connects_per_day || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Messages/day
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_messages_per_day -
                        sub.usage.linkedin_messages_per_day}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_messages_per_day || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Interactions/day
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_interacts_per_day -
                        sub.usage.linkedin_interacts_per_day}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_interacts_per_day || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Follows/day
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_follows_per_day -
                        sub.usage.linkedin_follows_per_day}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_follows_per_day || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Lead Search/day
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_leadsearch_per_day -
                        sub.usage.linkedin_leadsearch_per_day}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_leadsearch_per_day || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-5 w-5 text-blue-400" />
                    <Text className="flex-1 font-medium">
                      LinkedIn Lead Credits
                    </Text>
                    <Text className="font-semibold">
                      {sub.credits.linkedin_lead_credits -
                        sub.usage.linkedin_lead_credits}
                      <Text className="font-normal text-gray-400" asChild>
                        <span>
                          /{sub?.pricing_plan?.linkedin_lead_credits || 0}
                        </span>
                      </Text>
                    </Text>
                  </div>
                </div>
              </div>
              {canManageBilling &&
                subscriptionCreditProducts &&
                initialValues && (
                  <div className="mb-4 rounded-lg border border-solid border-[#2d2e30] bg-[#1d1e20] p-4">
                    <Text className="text-md mb-3 block font-bold text-white">
                      Purchase Additional Credits
                    </Text>
                    <PurchaseCreditsForm
                      initialValues={initialValues}
                      subscriptionCreditProducts={subscriptionCreditProducts}
                      onSubmit={onSubmitPurchaseCreditsForm}
                    />
                  </div>
                )}
            </>
          ) : null}

          <div className="flex w-full flex-col gap-4">
            <Link
              href="/settings/pricing"
              className="w-full hover:no-underline">
              <Button className="w-full">
                Upgrade Plan <FiArrowUpRight className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
