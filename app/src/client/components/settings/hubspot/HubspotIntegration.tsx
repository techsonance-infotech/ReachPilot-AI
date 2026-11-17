"use client";
import { useState } from "react";
import { SiHubspot } from "react-icons/si";
import { signIn } from "next-auth/react";
import { useUser } from "@/client/hooks/useUser";
import { Card } from "@/client/components/ui/card";
import { Button } from "@/client/components/ui/button";
import { Alert } from "@/client/components/ui/alert";
import { Check, HelpCircle, Link } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { useCreditCheckModal } from "../../modals/credit-check/hooks/useCreditCheckModal";

function HubspotIntegration() {
  const [connectingWithHubspot, setConnectingWithHubspot] = useState(false);
  const user = useUser();

  const { data: hubspotFeaturecheck, refetch: refetchHubspotFeaturecheck } =
    useQuery(featureCheckApi.check(["hubspotIntegration"]));
  const { open: openModal } = useCreditCheckModal({
    ...hubspotFeaturecheck,
  });
  const onClickConnectHubspot = async () => {
    if (!user.canEdit) {
      return;
    }

    const { data: hubspotFeaturecheck } = await refetchHubspotFeaturecheck();

    if (hubspotFeaturecheck && !hubspotFeaturecheck?.allowed) {
      openModal(hubspotFeaturecheck);
      return;
    }

    signIn("hubspot");
    setConnectingWithHubspot(true);
  };

  return (
    <Card className="card-enhanced mx-auto max-w-3xl rounded-lg border border-zinc-800 bg-zinc-950 p-8 shadow-lg">
      <h2 className="mb-6 text-center text-xl font-semibold">
        Connect to Hubspot
      </h2>

      <div className="flex flex-col items-center justify-center p-8">
        <div className="icon-glow mb-6 flex h-16 w-16 items-center justify-center rounded-full">
          <Link className="h-8 w-8 text-white" />
        </div>

        <p className="mb-8 max-w-md text-center text-zinc-300">
          Connect your Hubspot account to import leads and sync contact data
          between platforms.
        </p>

        <Button
          onClick={onClickConnectHubspot}
          disabled={connectingWithHubspot || !hubspotFeaturecheck}
          isLoading={connectingWithHubspot}
          className={`flex h-12 max-w-md items-center justify-between rounded-md px-6 py-3 text-white transition-all hover:bg-opacity-90 ${connectingWithHubspot ? "cursor-not-allowed opacity-75" : ""}`}>
          <div className="flex items-center">
            <div className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-orange-500">
              <SiHubspot className="!h-3.5 !w-3.5" />
            </div>
            <span className="text-baseConfigure Hubspot Fields">
              Connect with Hubspot
            </span>
          </div>
        </Button>

        {connectingWithHubspot && (
          <p className="mt-3 text-xs text-zinc-400">
            Authorizing access to your Hubspot account...
          </p>
        )}
      </div>

      <Alert className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-start">
          <HelpCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" />
          <div>
            <h3 className="mb-2 text-base font-medium">
              Why connect to Hubspot?
            </h3>
            <p className="text-sm text-zinc-400">
              Connecting to Hubspot allows you to:
            </p>
            <ul className="mt-2 space-y-1">
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Import your Hubspot contacts for campaigns
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Automatically update contact status in Hubspot based on email
                  engagement
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Sync email engagement data back to Hubspot as activities
                </span>
              </li>
              <li className="flex items-start">
                <Check className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                <span className="text-sm text-zinc-300">
                  Keep your Hubspot database up-to-date with campaign results
                </span>
              </li>
            </ul>
          </div>
        </div>
      </Alert>
    </Card>
  );
}

export default HubspotIntegration;
