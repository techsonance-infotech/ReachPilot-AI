"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../../components/ui/dialog";
import { FiArrowDownCircle, FiUsers } from "react-icons/fi";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";
import { MdOutlineMailOutline } from "react-icons/md";
import {
  PaperAirplaneIcon,
  RocketLaunchIcon,
  FireIcon,
} from "@heroicons/react/24/outline";
import { TbUserSearch } from "react-icons/tb";
import { CiUser } from "react-icons/ci";
import { LuSearch } from "react-icons/lu";
import { TrashIcon, AlertTriangle } from "lucide-react";
import { Spinner } from "../../ui/spinner";
import dayjs from "dayjs";
import { PricingPlanRow } from "@reachpilot-ai/db";
import { IoVideocamOutline } from "react-icons/io5";
import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { UNLIMITED_PLAN_CREDITS } from "@/common/constants";

export default function CancelSubscriptionModal({
  isOpen,
  onClose,
  onConfirm,
  cancelPlanLoading,
  plan,
  activeSubscription,
  freeTierPlan,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  cancelPlanLoading: boolean;
  plan: PricingPlanRow;
  activeSubscription?: SubscriptionWithUsage;
  freeTierPlan?: PricingPlanRow;
}) {
  // Check if current usage exceeds free tier limits
  const getExceedingResourcesForCancellation = () => {
    if (!activeSubscription || !freeTierPlan) {
      return [];
    }

    const exceedingResources = [];

    if (
      activeSubscription.usage.campaign_credits > freeTierPlan.campaign_credits
    ) {
      exceedingResources.push({
        name: "Campaigns",
        current: activeSubscription.usage.campaign_credits,
        limit: freeTierPlan.campaign_credits,
      });
    }

    if (
      activeSubscription.usage.workspace_credits >
      freeTierPlan.workspace_credits
    ) {
      exceedingResources.push({
        name: "Workspaces",
        current: activeSubscription.usage.workspace_credits,
        limit: freeTierPlan.workspace_credits,
      });
    }

    if (activeSubscription.usage.seat_credits > freeTierPlan.seat_credits) {
      exceedingResources.push({
        name: "Seats",
        current: activeSubscription.usage.seat_credits,
        limit: freeTierPlan.seat_credits,
      });
    }

    return exceedingResources;
  };

  const exceedingResources = getExceedingResourcesForCancellation();
  const isCancellationBlocked = exceedingResources.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-screen max-w-2xl overflow-y-auto rounded-xl bg-gray-900 p-6 text-white">
        <DialogTitle></DialogTitle>
        <DialogDescription></DialogDescription>
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-4 rounded-full bg-[#4A2618] p-2.5">
            <FiArrowDownCircle className="h-6 w-6 text-orange-200" />
          </div>
          <h2 className="text-3xl font-bold">Cancel Subscription</h2>
          <p className="mt-1 text-gray-400">
            Your credits will still be valid until{" "}
            {dayjs().add(30, "day").format("DD/MM/YYYY")}
          </p>
        </div>

        <div className="mb-6 rounded-lg border border-[#70391b] bg-[#291a17] p-4">
          <div className="flex items-start gap-2">
            <IoIosCheckmarkCircleOutline className="h-6 w-6 text-[#f5d664]" />
            <p className="font-semibold text-[#f5d664]">
              Are you sure you want to Cancel Subscription?
            </p>
          </div>
        </div>

        {/* Cancellation Warning Section */}
        {isCancellationBlocked && freeTierPlan && (
          <div className="mb-4 rounded-lg border border-red-500 bg-red-900/20 p-4">
            <div className="flex gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-400" />
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-red-200">
                    Cannot Cancel - Usage Exceeds Free Tier Limits
                  </p>
                  <p className="mt-1 text-sm text-red-300">
                    Your current usage exceeds what is allowed on the{" "}
                    <span className="font-semibold">
                      {freeTierPlan.plan_name}
                    </span>{" "}
                    plan you'll be downgraded to after cancellation.
                  </p>
                </div>

                <div className="space-y-2 rounded bg-red-800/30 p-3">
                  <p className="text-sm font-medium text-red-200">
                    Resources exceeding the {freeTierPlan.plan_name} plan
                    limits:
                  </p>
                  <ul>
                    {exceedingResources.map((resource, index) => (
                      <li
                        key={index}
                        className="list-inside list-disc pl-1 text-sm text-red-300">
                        <span className="font-bold text-red-100">
                          {resource.name}:
                        </span>{" "}
                        {resource.current} currently used / {resource.limit}{" "}
                        allowed on {freeTierPlan.plan_name}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-red-200">
                    <strong>Required action:</strong> You must reduce your usage
                    in the above resources to be within the{" "}
                    {freeTierPlan.plan_name} plan limits before you can proceed
                    with the cancellation. Please delete or deactivate the
                    excess resources and try again.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 rounded-lg border border-[#70391b] bg-[#2f2223] p-4">
          <p className="mb-3 font-bold text-[#f5d664]">
            Current: {plan?.plan_name}
          </p>
          <div className="flex flex-col gap-2">
            <CreditItem
              icon={<FiUsers />}
              text={`${plan?.workspace_credits} workspace`}
              color="text-purple-400"
            />
            <CreditItem
              icon={<PaperAirplaneIcon className="h-5 w-5" />}
              text={`${plan?.campaign_credits >= UNLIMITED_PLAN_CREDITS ? "Unlimited" : plan?.campaign_credits} Campaign Credits`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<LuSearch />}
              text={`${plan?.lead_search_credits} Search credits`}
              color="text-yellow-300"
            />
            <CreditItem
              icon={<MdOutlineMailOutline />}
              text={`${plan?.email_credits} Email credits`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<CiUser />}
              text={`${plan?.seat_credits} Seat Credits`}
              color="text-purple-400"
            />
            <CreditItem
              icon={<RocketLaunchIcon className="h-5 w-5" />}
              text={`${plan?.lead_enrichment_credits} Lead Enrichment Credits`}
              color="text-yellow-300"
            />
            <CreditItem
              icon={<IoVideocamOutline className="h-5 w-5" />}
              text={`${plan?.video_credits} Video Credits`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<TbUserSearch />}
              text={`${plan?.customer_fit_credits} Customer Fit Credits`}
              color="text-purple-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.email_warmup_credits} Email Warmup Credits`}
              color="text-yellow-300"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_credits} LinkedIn Credits`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_campaigns || 0} LinkedIn Campaigns`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_seats || 0} LinkedIn Seats`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_connects_per_day || 0} LinkedIn Connects/day`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_messages_per_day || 0} LinkedIn Messages/day`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_interacts_per_day || 0} LinkedIn Interactions/day`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_follows_per_day || 0} LinkedIn Follows/day`}
              color="text-yellow-300"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_leadsearch_per_day || 0} LinkedIn Lead Search/day`}
              color="text-blue-400"
            />
            <CreditItem
              icon={<FireIcon className="h-5 w-5" />}
              text={`${plan?.linkedin_lead_credits || 0} LinkedIn Lead Credits`}
              color="text-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-between gap-4">
          <button
            className="h-10 w-full rounded-lg border border-white bg-black text-white hover:bg-gray-800 disabled:opacity-50"
            disabled={cancelPlanLoading}
            onClick={onClose}>
            Cancel
          </button>
          <button
            className={`h-10 w-full rounded-lg text-white ${
              isCancellationBlocked
                ? "cursor-not-allowed bg-gray-600 opacity-50"
                : "bg-[#8c2823] hover:bg-[#9B2C2C]"
            } disabled:opacity-50`}
            disabled={cancelPlanLoading || isCancellationBlocked}
            onClick={onConfirm}>
            <div className="flex h-full w-full items-center justify-center">
              {cancelPlanLoading ? (
                <Spinner className="mx-auto size-4" />
              ) : (
                <>
                  <TrashIcon className="mr-2 h-5 w-5" />
                  {isCancellationBlocked ? "Reduce Usage to Proceed" : "Yes"}
                </>
              )}
            </div>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type CreditItemProps = {
  icon: React.ReactNode;
  text: string;
  color: string;
};

function CreditItem({ icon, text, color }: CreditItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-5 w-5 ${color}`}>{icon}</div>
      <p className="font-medium">{text}</p>
    </div>
  );
}
