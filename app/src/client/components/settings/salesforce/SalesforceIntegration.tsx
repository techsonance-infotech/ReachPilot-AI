"use client";

import React, { useState } from "react";
import { LinkIcon, Check, HelpCircle, Loader2 } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { Alert } from "@/client/components/ui/alert";
import { Card } from "@/client/components/ui/card";
import { SiSalesforce } from "react-icons/si";
import { signIn } from "next-auth/react";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { useQuery } from "@tanstack/react-query";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";

const SalesforceIntegration = () => {
  const [connectingWithSalesforce, setConnectingWithSalesforce] =
    useState(false);

  const {
    data: salesForceFeatureData,
    refetch: refetchSalesForceFeatureData,
    isRefetching: isRefetchingSalesForceFeatureData,
  } = useQuery(featureCheckApi.check(["salesforceIntegration"]));

  const { open: openModal } = useCreditCheckModal({
    ...salesForceFeatureData,
  });

  const handleConnectSalesforce = async () => {
    const salesForceFeatureData = await refetchSalesForceFeatureData();

    if (!salesForceFeatureData.data?.allowed) {
      openModal({ ...salesForceFeatureData.data });
      return;
    }

    setConnectingWithSalesforce(true);
    await signIn("salesforce");
  };

  return (
    <Card className="card-enhanced mx-auto max-w-2xl rounded-lg p-8">
      <h2 className="mb-6 text-center text-xl font-semibold">
        Connect to Salesforce
      </h2>

      <div className="flex flex-col items-center justify-center p-8">
        <div className="icon-glow mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/20">
          <LinkIcon className="h-8 w-8 text-white" />
        </div>

        <p className="mb-8 max-w-md text-center text-zinc-300">
          Connect your Salesforce account to import contacts and sync engagement
          data between systems.
        </p>

        <Button
          onClick={handleConnectSalesforce}
          disabled={
            connectingWithSalesforce || isRefetchingSalesForceFeatureData
          }
          className={`flex items-center justify-center rounded-md bg-[#006239] px-6 py-3 font-medium text-white transition-all hover:bg-opacity-90 ${connectingWithSalesforce ? "cursor-not-allowed opacity-75" : ""}`}>
          {isRefetchingSalesForceFeatureData ? (
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          ) : (
            <div className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500">
              <SiSalesforce width={14} height={14} />
            </div>
          )}
          <span>
            {isRefetchingSalesForceFeatureData || connectingWithSalesforce
              ? "Connecting..."
              : "Connect with Salesforce"}
          </span>
        </Button>

        {connectingWithSalesforce && (
          <p className="mt-3 text-xs text-zinc-400">
            Authorizing access to your Salesforce account...
          </p>
        )}
      </div>

      <Alert className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-start">
          <HelpCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" />
          <div>
            <h3 className="mb-2 text-base font-medium">
              Why connect to Salesforce?
            </h3>
            <p className="text-sm text-zinc-400">
              Connecting to Salesforce allows you to:
            </p>
            <ul className="mt-2 space-y-1">
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Import your Salesforce contacts for campaigns
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Automatically update contact status in Salesforce based on
                  email engagement
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Sync email engagement data back to Salesforce as activities
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Keep your Salesforce database up-to-date with campaign results
                </span>
              </li>
            </ul>
          </div>
        </div>
      </Alert>
    </Card>
  );
};

export default SalesforceIntegration;
