import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { salesforceApi } from "@/client/api/query-keys/salesforce";
import {
  useLogoutSalesforce,
  useSyncSalesforceData,
  useUpdateSalesforceAuth,
} from "@/client/api/mutations/salesforce";
import { Card } from "../../ui/card";
import MapFieldsStep from "./steps/MapFieldsStep";
import SyncingStep from "./steps/SyncingStep";
import CompleteStep from "./steps/CompleteStep";
import { SiSalesforce } from "react-icons/si";

interface SalesforceConfigureFormProps {
  step?: string;
  onComplete?: () => void;
  onDisconnect?: () => void;
  syncStats?: {
    total: number;
    imported: number;
    failed: number;
  };
}

export type SalesforceConfigureFormSchema = {
  linkedinUrlField: string;
  leadStatusField: string;
};

function SalesforceConfigureForm({
  step = "mapFields",
  onComplete,
  onDisconnect,
  syncStats = {
    total: 0,
    imported: 0,
    failed: 0,
  },
}: SalesforceConfigureFormProps) {
  const router = useRouter();
  const [isFormCollapsed, setIsFormCollapsed] = useState(step === "syncing");

  const { data: salesforceAuth } = useQuery(salesforceApi.auth);

  const {
    mutateAsync: logoutSalesforce,
    isPending: isSalesforceDisconnecting,
  } = useLogoutSalesforce();

  const { mutateAsync: updateSalesforceAuth } = useUpdateSalesforceAuth();

  const { mutateAsync: syncSalesforceData, isPending: isSyncing } =
    useSyncSalesforceData();

  const { data: salesforceCampaigns } = useQuery({
    ...salesforceApi.campaigns,
    enabled: !!salesforceAuth,
  });

  const salesforceAccount = {
    name: "Salesforce connected",
    instance: salesforceAuth?.workspace_id || "N/A",
  };

  const handleSubmit = async (values: SalesforceConfigureFormSchema) => {
    await updateSalesforceAuth({
      linkedin_url_field:
        values.linkedinUrlField === "none" ? "" : values.linkedinUrlField,
      lead_status_field:
        values.leadStatusField === "none" ? "" : values.leadStatusField,
    });

    if (onComplete) {
      onComplete();
    } else {
      await syncSalesforceData();
      router.push("/lists");
    }
  };

  const handleLogout = async () => {
    await logoutSalesforce();

    if (onDisconnect) {
      onDisconnect();
    } else {
      router.push("/settings/salesforce");
    }
  };

  const handleViewContacts = () => {
    if (!salesforceCampaigns?.[0]) {
      router.push("/lists");
      return;
    }

    router.push(
      `/lists/${salesforceCampaigns?.[0]?.id}?type=SALESFORCE&name=${salesforceCampaigns?.[0]?.name}`,
    );
  };

  const handleManualSync = async () => {
    await syncSalesforceData();
  };

  useEffect(() => {
    setIsFormCollapsed(step === "syncing");
  }, [step]);

  if (!salesforceAuth && step === "mapFields") {
    return null;
  }

  return (
    <Card className="card-enhanced mx-auto max-w-2xl rounded-lg border border-zinc-800 bg-zinc-950 p-8 shadow-lg">
      {step === "mapFields" && salesforceAuth && !isFormCollapsed && (
        <MapFieldsStep
          salesforceAuth={salesforceAuth}
          handleSubmit={handleSubmit}
          handleLogout={handleLogout}
          isSalesforceDisconnecting={isSalesforceDisconnecting}
          salesforceAccount={salesforceAccount}
        />
      )}

      {(step === "syncing" || isFormCollapsed) && (
        <SyncingStep
          isSyncing={isSyncing}
          handleLogout={handleLogout}
          isDisconnecting={isSalesforceDisconnecting}
          account={salesforceAccount}
          icon={<SiSalesforce className="h-6 w-6 text-white" />}
          title="Salesforce Sync in Progress"
          description="We're syncing your Salesforce contacts. This may take a few minutes."
          iconBgColor="bg-[#0094FF]"
        />
      )}

      {step === "complete" && (
        <CompleteStep
          syncStats={syncStats}
          handleLogout={handleLogout}
          handleViewContacts={handleViewContacts}
          handleManualSync={handleManualSync}
          isManualSyncing={isSyncing}
          isDisconnecting={isSalesforceDisconnecting}
          account={salesforceAccount}
          title="Salesforce"
          icon={<SiSalesforce className="h-6 w-6 text-white" />}
          iconBgColor="bg-[#0094FF]"
        />
      )}
    </Card>
  );
}

export default SalesforceConfigureForm;
