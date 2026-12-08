"use client";

import { salesforceApi } from "@/client/api/query-keys/salesforce";
import SalesforceIntegration from "@/client/components/settings/salesforce/SalesforceIntegration";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSyncSalesforceData } from "@/client/api/mutations/salesforce";
import { useRouter } from "next/navigation";
import SalesforceConfigureForm from "./SalesforceConfigureForm";
import StepsWizard from "../../common/stepWizard/StepWizard";
import Loader from "../../Loader";
import { genericStatus } from "@reachpilot-ai/db";

interface SyncStats {
  total: number;
  imported: number;
  failed: number;
}

export function SalesforceIntegrationSettings() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<string>("loading");
  const [syncStats, setSyncStats] = useState<SyncStats>({
    total: 0,
    imported: 0,
    failed: 0,
  });

  const {
    data: salesforceAuth,
    isLoading: isAuthLoading,
    refetch,
  } = useQuery(salesforceApi.auth);

  useEffect(() => {
    if (salesforceAuth?.sync_status === genericStatus.Values.Loading) {
      const interval = setInterval(() => {
        refetch();
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [salesforceAuth?.sync_status, refetch]);

  const { mutateAsync: syncSalesforceData } = useSyncSalesforceData();

  useEffect(() => {
    if (isAuthLoading) {
      setCurrentStep("loading");
      return;
    }
    if (!salesforceAuth) {
      setCurrentStep("connect");
      return;
    }

    if (salesforceAuth.sync_status === genericStatus.Values.Success) {
      setCurrentStep("complete");
      return;
    }

    if (salesforceAuth.sync_status === genericStatus.Values.Loading) {
      setCurrentStep("syncing");
      return;
    }

    setCurrentStep("mapFields");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthLoading, salesforceAuth?.sync_status]);

  const handleStartSync = async () => {
    setCurrentStep("syncing");

    try {
      const result = await syncSalesforceData();

      if (result && typeof result === "object" && "stats" in result) {
        const resultStats = result.stats as Partial<SyncStats>;
        setSyncStats({
          total: resultStats.total || 0,
          imported: resultStats.imported || 0,
          failed: resultStats.failed || 0,
        });
      }

      setCurrentStep("complete");
    } catch (_) {
      setCurrentStep("mapFields");
    }
  };

  const handleDisconnect = () => {
    setCurrentStep("connect");
  };

  const getStepNumber = (stepName: string): number => {
    switch (stepName) {
      case "connect":
        return 1;
      case "mapFields":
        return 2;
      case "syncing":
      case "complete":
        return 3;
      default:
        return 1;
    }
  };

  const getCompletedSteps = (stepName: string): (string | number)[] => {
    switch (stepName) {
      case "mapFields":
        return [1];
      case "syncing":
      case "complete":
        return [1, 2];
      default:
        return [];
    }
  };

  if (isAuthLoading || currentStep === "loading") {
    return (
      <div className="mt-20 flex h-full w-full justify-center">
        <Loader position="relative my-4" size={50} />
      </div>
    );
  }

  return (
    <div>
      <StepsWizard
        steps={[
          { id: 1, label: "Connect Salesforce" },
          { id: 2, label: "Map Columns" },
          { id: 3, label: "Sync Complete" },
        ]}
        stepMainContainer="!p-0"
        currentStep={getStepNumber(currentStep)}
        completedSteps={getCompletedSteps(currentStep)}
      />
      {currentStep === "connect" && <SalesforceIntegration />}
      {currentStep === "mapFields" && (
        <SalesforceConfigureForm
          step="mapFields"
          onComplete={handleStartSync}
          onDisconnect={handleDisconnect}
        />
      )}
      {currentStep === "syncing" && (
        <SalesforceConfigureForm
          step="syncing"
          onDisconnect={handleDisconnect}
        />
      )}
      {currentStep === "complete" && (
        <SalesforceConfigureForm
          step="complete"
          syncStats={syncStats}
          onDisconnect={handleDisconnect}
          onComplete={() => router.push("/lists")}
        />
      )}
    </div>
  );
}
