"use client";

import { CampaignSetup } from "@/client/components/campaigns/campaign-creation/CampaignSetup";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { useQuery } from "@tanstack/react-query";
import { isMissingAccountInfo } from "@/client/services/isMissingAccountInfo";
import { useUser } from "@/client/hooks/useUser";
import { Spinner } from "@/client/components/ui/spinner";

export const dynamic = "force-dynamic";

export default function CreateCampaign() {
  const router = useRouter();
  const { user, role: _, canEdit } = useUser(); // Rename to _ to indicate intentionally unused
  const { data: companyDetail, isLoading: isCompanyDetailLoading } = useQuery(
    companyDetailApi.single,
  );
  const { data: sellerPersonas, isLoading: areSellerPersonasLoading } =
    useQuery(sellerPersonaApi.all);
  const { data: mailboxes, isLoading: areMailboxesLoading } = useQuery(
    mailboxApi.all,
  );

  const isLoading =
    isCompanyDetailLoading ||
    areSellerPersonasLoading ||
    areMailboxesLoading ||
    !user;

  // Safety check - redirect if user is a viewer or if account info is missing
  useEffect(() => {
    // First check if the user doesn't have edit permissions (is a viewer)
    if (user && !canEdit) {
      router.replace("/campaigns");
      return;
    }

    // Then check if account info is missing after loading
    if (!isLoading) {
      if (isMissingAccountInfo(companyDetail, sellerPersonas)) {
        router.replace("/campaigns");
      }
    }
  }, [
    router,
    companyDetail,
    sellerPersonas,
    mailboxes,
    isLoading,
    user,
    canEdit,
  ]);

  // Show a loading spinner while checking permissions and data
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  // Only render the campaign setup if the user has edit permissions
  return canEdit ? <CampaignSetup /> : null;
}
