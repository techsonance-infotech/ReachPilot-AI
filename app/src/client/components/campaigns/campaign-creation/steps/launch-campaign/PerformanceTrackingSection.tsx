"use client";

import { Label } from "@/client/components/ui/label";
import { Switch } from "@/client/components/ui/switch";
import { useFormikContext } from "formik";
import { Info } from "lucide-react";
import Link from "next/link";
import { CampaignLaunchFormValues } from "./CampaignEmailConfig";

export const PerformanceTrackingSection = ({
  isViewOnly,
}: {
  isViewOnly?: boolean;
}) => {
  const { values, setFieldValue } =
    useFormikContext<CampaignLaunchFormValues>();

  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Label
            htmlFor="performanceTrackingEnabled"
            className="text-lg font-medium">
            Performance Tracking
          </Label>
          <Switch
            className="data-[state=unchecked]:bg-white/10"
            id="performanceTrackingEnabled"
            checked={values.performanceTrackingEnabled}
            onCheckedChange={(checked) =>
              setFieldValue("performanceTrackingEnabled", checked)
            }
            disabled={isViewOnly}
          />
        </div>
        {!values.performanceTrackingEnabled && (
          <p className="text-sm text-gray-400">
            Disabling performance tracking improve deliverability, but some
            counts might not be available.
          </p>
        )}
        {values.performanceTrackingEnabled && (
          <>
            <p className="text-sm text-gray-400">
              Enabling performance tracking may lower deliverability, but
              provides detailed open, click, and reply metrics
            </p>
            <div className="mt-4 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
              <div className="flex items-start">
                <Info className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" />
                <div className="space-y-2">
                  <h4 className="font-medium text-blue-400">
                    Important: Custom Domain Setup
                  </h4>
                  <p className="text-sm leading-relaxed text-blue-300">
                    To ensure high deliverability, add all your mailboxes to
                    custom domains so that the tracking pixel will match the
                    sending domain instead of ReachPilot-AI's default.
                  </p>
                  <div className="rounded-md border border-blue-500/20 bg-blue-500/20 p-3">
                    <p className="mb-1 text-sm font-medium text-blue-200">
                      Example:
                    </p>
                    <p className="text-sm text-blue-300">
                      If you send from{" "}
                      <span className="font-mono text-blue-200">
                        john@yourcompany.com
                      </span>
                      , the default URL is{" "}
                      <span className="font-mono text-blue-200">
                        https://reachpilot.ai/trackingpixel.jpg
                      </span>
                      , but with custom domains it becomes{" "}
                      <span className="font-mono text-blue-200">
                        https://yourcompany.com/trackingpixel.jpg
                      </span>
                      .
                    </p>
                  </div>
                  <p className="text-sm text-blue-300">
                    Go to{" "}
                    <Link
                      href="/settings/custom-domains"
                      className="font-medium underline hover:text-blue-200">
                      Settings &gt; Custom domains
                    </Link>{" "}
                    and follow the instructions to add all of your mailbox's
                    domains.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
