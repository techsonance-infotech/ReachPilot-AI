"use client";
import { Button } from "@/client/components/ui/button";
import { LuLink } from "react-icons/lu";
import { GoArrowRight } from "react-icons/go";
import { useUser } from "@/client/hooks/useUser";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { LinkedInIcon } from "../../icons/LinkedInIcon";
import { useQuery } from "@tanstack/react-query";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { Loader2 } from "lucide-react";

const LinkedInIntegration = () => {
  const user = useUser();

  const {
    data: linkedinSeatsFeatureData,
    refetch: refetchLinkedinSeatsFeatureData,
    isRefetching: isRefetchingLinkedinSeatsFeatureData,
  } = useQuery(featureCheckApi.check(["linkedinSeats"]));

  const { open: openModal } = useCreditCheckModal({
    ...linkedinSeatsFeatureData,
  });

  const onClickConnectLinkedIn = async () => {
    const linkedinSeatsFeatureData = await refetchLinkedinSeatsFeatureData();

    if (!linkedinSeatsFeatureData.data?.allowed) {
      openModal({ ...linkedinSeatsFeatureData.data });
      return;
    }

    window.open("/register-linkedin", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mt-8 flex w-full flex-col items-center">
      <div className="mb-10 flex w-full max-w-2xl flex-col items-center rounded-2xl border border-zinc-800 bg-zinc-900/95 px-6 py-10 shadow-lg">
        <div className="flex flex-col items-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800 shadow">
            <LuLink className="h-8 w-8 text-zinc-300" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-zinc-100">
            LinkedIn Integration
          </h2>
          <p className="mb-6 max-w-md text-center text-zinc-400">
            Connect your LinkedIn account to unlock powerful automation features
            and expand your outreach capabilities
          </p>
          <Button
            onClick={onClickConnectLinkedIn}
            disabled={!user.canEdit || isRefetchingLinkedinSeatsFeatureData}
            className="flex items-center gap-2 rounded-lg px-6 py-2 text-base text-zinc-100 transition disabled:cursor-not-allowed disabled:opacity-50">
            <span className="flex items-center gap-2">
              <span className="rounded p-1">
                {isRefetchingLinkedinSeatsFeatureData ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <LinkedInIcon className="h-5 w-5 text-[#0077B5]" />
                )}
              </span>
              Connect with LinkedIn
            </span>
            <GoArrowRight size="1.25rem" className="ml-2 text-zinc-400" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LinkedInIntegration;
