"use client";

import { RadioGroup, RadioGroupItem } from "@/client/components/ui/radio-group";
import { Label } from "@/client/components/ui/label";
import { Input } from "@/client/components/ui/input";
import { useFormikContext } from "formik";
import { CampaignLaunchFormValues } from "./CampaignEmailConfig";
import { Edit3, Info } from "lucide-react";
import { unsubscribeType } from "@reachpilot-ai/db";

export const UnsubscribeSettingsSection = ({
  isViewOnly,
}: {
  isViewOnly?: boolean;
}) => {
  const { values, setFieldValue, setFieldTouched, errors, touched } =
    useFormikContext<CampaignLaunchFormValues>();

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2">
        <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-400" />
        <p className="text-sm text-gray-300">
          CAN-SPAM compliance requires providing a way for recipients to opt out
          of future emails. Choose how you want to handle unsubscribe requests.
        </p>
      </div>

      <RadioGroup
        defaultValue={unsubscribeType.Values.NO_DICE}
        value={values.unsubscribe_type}
        onValueChange={(value) => setFieldValue("unsubscribe_type", value)}
        disabled={isViewOnly}
        className="space-y-4">
        <div className="rounded-lg border border-gray-700 p-4 transition-colors hover:bg-gray-900/50">
          <div className="flex items-start gap-3">
            <RadioGroupItem
              value={unsubscribeType.Values.NO_DICE}
              id="no-dice"
              className="mt-0.5"
            />
            <div className="space-y-2">
              <Label
                htmlFor="no-dice"
                className="text-ms cursor-pointer text-base font-medium text-white">
                Reply-based unsubscribe
              </Label>
              <p className="text-sm text-gray-400">
                Recipients can unsubscribe by replying with "no dice" to your
                email. The message "
                <span className="text-white">
                  If you're not interested, reply with the words "No dice" and
                  we'll no longer email you.
                </span>
                " will be added to your email footer.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-700 p-4 transition-colors hover:bg-gray-800/50">
          <div className="flex items-start gap-3">
            <RadioGroupItem
              value={unsubscribeType.Values.LINK}
              id="link"
              className="mt-0.5"
            />
            <div className="space-y-2">
              <Label
                htmlFor="link"
                className="cursor-pointer text-base font-medium text-white">
                One-click unsubscribe link
              </Label>
              <p className="text-sm text-gray-400">
                An unsubscribe link will be automatically added to the footer of
                your email. Recipients will need to confirm their email address
                when they click the link, preventing bot unsubscribes. You'll
                receive notifications when recipients opt out.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-700 p-4 transition-colors hover:bg-gray-800/50">
          <div className="flex items-start gap-3">
            <RadioGroupItem
              value={unsubscribeType.Values.SIGNATURE}
              id="signature"
              className="mt-0.5"
            />
            <div className="space-y-2">
              <Label
                htmlFor="signature"
                className="cursor-pointer text-base font-medium text-white">
                Custom signature line
              </Label>
              <p className="text-sm text-gray-400">
                Add a personal sign-off below your email content. No unsubscribe
                link will be included. If a prospect replies with “unsubscribe”
                (or a negative response), they’ll automatically be unsubscribed.
              </p>

              {values.unsubscribe_type === unsubscribeType.Values.SIGNATURE && (
                <div className="mt-4 space-y-3">
                  <div className="relative">
                    <Input
                      id="custom_signature"
                      type="text"
                      value={values.custom_signature ?? ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFieldValue("custom_signature", value);
                      }}
                      onBlur={() => setFieldTouched("custom_signature", true)}
                      disabled={isViewOnly}
                      placeholder="Sent from my iPhone"
                      className="border-gray-600 bg-gray-800 pr-16 text-white placeholder-gray-400 focus:border-blue-500"
                    />
                    <div className="absolute right-3 top-1/2 flex -translate-y-1/2 transform items-center gap-2">
                      <Edit3 className="h-4 w-4" />
                    </div>
                  </div>

                  {errors.custom_signature && touched.custom_signature && (
                    <div className="text-sm text-red-400">
                      {errors.custom_signature}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </RadioGroup>
    </div>
  );
};
