"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Button } from "@/client/components/ui/button";
import { Form, FieldArray, FormikProvider, FormikProps } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Textarea } from "@/client/components/forms/components/Textarea";
import {
  MessageSquare,
  ThumbsUp,
  Award,
  ExternalLink,
  Info,
  Mail,
  Copy,
} from "lucide-react";
import { MultiSelectBadge } from "@/client/components/forms/components/MultiSelectBadge";
import { LINKEDIN_MESSAGE_SEQUENCE } from "@/client/components/campaigns/campaign-creation/steps/linkedin/LinkedInCampaignOfferStep";
import { Tuple } from "@/common/utils/types";

export const formLinkedInCampaignOffer = z.object({
  details: z.string().trim().min(1),
  benefits: z.string().trim(),
  social_proof: z.string().trim(),
  cta_text: z.string().trim().optional(),
  cta_url: z.string().trim().optional(),
  includeCtaInMessage: z.boolean(),
});
export type FormLinkedInCampaignOffer = z.infer<
  typeof formLinkedInCampaignOffer
>;

const formLinkedInCampaignOfferValues = z
  .object({
    offer: z.tuple(
      Array(4).fill(formLinkedInCampaignOffer) as Tuple<
        typeof formLinkedInCampaignOffer,
        4
      >,
    ),
    isSameOfferForAllMessages: z.boolean(),
    currentOfferIndex: z.number(),
  })
  .superRefine((data, ctx) => {
    if (data.isSameOfferForAllMessages) {
      if (!data.offer[0].details) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Required",
          path: ["offer", 0, "details"],
        });
      }
    } else {
      data.offer.forEach((offer, index) => {
        if (!offer.details) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Required",
            path: ["offer", index, "details"],
          });
        }
      });
    }
  });

export type LinkedInCampaignOfferFormValues = z.infer<
  typeof formLinkedInCampaignOfferValues
>;

export const linkedInCampaignOfferValidationSchema = toFormikValidationSchema(
  formLinkedInCampaignOfferValues,
);

export type LinkedInCampaignOfferFormProps = {
  isViewOnly?: boolean;
  formik: FormikProps<LinkedInCampaignOfferFormValues>;
};

export function LinkedInCampaignOfferForm({
  isViewOnly,
  formik,
}: LinkedInCampaignOfferFormProps) {
  const { values, setFieldValue } = formik;

  const currentOfferIndex = values.isSameOfferForAllMessages
    ? 0
    : values.currentOfferIndex;

  const onClickCopyOfferFromFirstOffer = (index: number) => {
    setFieldValue(`offer.${index}`, {
      ...values.offer[0],
    });
  };

  return (
    <FormikProvider value={formik}>
      <Form id="campaign-offer-form">
        <div className="mx-auto flex max-w-4xl flex-col rounded-xl border border-gray-600 px-14 py-7">
          <div className="mb-6 flex justify-end">
            <div className="flex items-center rounded-full bg-[#12121a]/90 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setFieldValue("isSameOfferForAllMessages", true)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  values.isSameOfferForAllMessages
                    ? "bg-[#1e1e24] text-white"
                    : "text-zinc-400"
                }`}
                disabled={isViewOnly}>
                Same offer for all messages
              </button>
              <button
                type="button"
                onClick={() =>
                  setFieldValue("isSameOfferForAllMessages", false)
                }
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  !values.isSameOfferForAllMessages
                    ? "bg-[#1e1e24] text-white"
                    : "text-zinc-400"
                }`}
                disabled={isViewOnly}>
                <Mail className="mr-1.5 inline h-4 w-4 text-emerald-500" />
                Unique per message
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-[#0c0c0f]/90 shadow-2xl shadow-black/40 backdrop-blur-sm">
            <div className="border-b border-zinc-800/80 bg-gradient-to-r from-[#141419] to-[#0a0a0e] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-medium text-white">
                    {values.isSameOfferForAllMessages
                      ? "Campaign Offer"
                      : `${LINKEDIN_MESSAGE_SEQUENCE[values.currentOfferIndex]} Content`}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    {values.isSameOfferForAllMessages
                      ? "Configure your campaign offer details"
                      : `Customize your ${LINKEDIN_MESSAGE_SEQUENCE[values.currentOfferIndex].toLowerCase()} content`}
                  </p>
                </div>

                {!values.isSameOfferForAllMessages &&
                  values.currentOfferIndex > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onClickCopyOfferFromFirstOffer(values.currentOfferIndex)
                      }
                      className="border-zinc-700/60 bg-zinc-800/80 text-xs text-zinc-300 backdrop-blur-sm hover:bg-zinc-700/80 hover:text-white"
                      disabled={isViewOnly}>
                      <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy from Initial
                      Message
                    </Button>
                  )}
              </div>

              {!values.isSameOfferForAllMessages && (
                <div className="mt-4 flex overflow-x-auto border-b border-zinc-800/60 bg-gradient-to-r from-[#12121a]/90 to-[#0e0e14]/90 p-1.5 backdrop-blur-md">
                  {LINKEDIN_MESSAGE_SEQUENCE.map((message, index) => (
                    <Button
                      variant="outline"
                      type="button"
                      key={message}
                      onClick={() => setFieldValue("currentOfferIndex", index)}
                      className={`mx-1.5 whitespace-nowrap rounded-lg px-4 py-2.5 transition-all duration-200 ${
                        values.currentOfferIndex === index
                          ? "border border-zinc-700/60 bg-gradient-to-br from-zinc-800/90 to-zinc-700/80 text-white shadow-lg shadow-black/20"
                          : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                      }`}
                      disabled={isViewOnly}>
                      <div className="flex items-center">
                        <Mail
                          className={`mr-2 h-3.5 w-3.5 ${
                            values.currentOfferIndex === index
                              ? "text-emerald-500"
                              : "text-zinc-500"
                          }`}
                        />
                        <span className="text-sm font-medium">{message}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              )}
            </div>

            <FieldArray name="offer">
              {() => (
                <div className="space-y-8 p-6">
                  <div className="space-y-6">
                    <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-gradient-to-br from-[#12121a]/90 to-[#0a0a0e]/80 shadow-xl shadow-black/30 backdrop-blur-sm">
                      <div className="border-b border-zinc-800/60 bg-gradient-to-r from-[#141419] to-[#0a0a0e] p-5">
                        <div className="flex items-center space-x-4">
                          <div className="rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-700 p-2.5 shadow-inner shadow-black/20">
                            <MessageSquare className="h-5 w-5 text-emerald-500" />
                          </div>
                          <div>
                            <h2 className="text-lg font-medium tracking-tight text-white">
                              Campaign Information
                            </h2>
                            <p className="mt-0.5 text-sm text-zinc-400">
                              Add details about your campaign offer
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-6 p-5">
                        <Textarea
                          label="Campaign Details"
                          name={`offer.${currentOfferIndex}.details`}
                          className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                          placeholder="Describe your campaign and why leads should care about your product or service..."
                          disabled={isViewOnly}
                        />

                        <Textarea
                          label="Key Benefits"
                          name={`offer.${currentOfferIndex}.benefits`}
                          className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                          placeholder="List the key benefits your solution provides..."
                          subLabel={
                            <div className="mt-2 flex items-start">
                              <div className="mr-2 mt-0.5 flex-shrink-0">
                                <ThumbsUp className="h-4 w-4 text-emerald-500" />
                              </div>
                              <p className="text-xs text-zinc-400">
                                Focus on how your solution solves customer
                                problems and the value it delivers
                              </p>
                            </div>
                          }
                          disabled={isViewOnly}
                        />

                        <Textarea
                          label="Social Proof"
                          name={`offer.${currentOfferIndex}.social_proof`}
                          className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                          placeholder="Add social proof such as customer testimonials or case studies..."
                          subLabel={
                            <div className="mt-2 flex items-start">
                              <div className="mr-2 mt-0.5 flex-shrink-0">
                                <Award className="h-4 w-4 text-emerald-500" />
                              </div>
                              <p className="text-xs text-zinc-400">
                                Include customer testimonials, case studies, or
                                impressive statistics to build credibility
                              </p>
                            </div>
                          }
                          disabled={isViewOnly}
                        />
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-gradient-to-br from-[#12121a]/90 to-[#0a0a0e]/80 shadow-xl shadow-black/30 backdrop-blur-sm">
                      <div className="border-b border-zinc-800/60 bg-gradient-to-r from-[#141419] to-[#0a0a0e] p-5">
                        <div className="flex items-center space-x-4">
                          <div className="rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-700 p-2.5 shadow-inner shadow-black/20">
                            <ExternalLink className="h-5 w-5 text-emerald-500" />
                          </div>
                          <div>
                            <h2 className="text-lg font-medium tracking-tight text-white">
                              Call-To-Action
                            </h2>
                            <p className="mt-0.5 text-sm text-zinc-400">
                              Configure your CTA
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6 p-5">
                        <div className="space-y-4">
                          <div className="block text-sm font-medium text-zinc-300">
                            Call-To-Action
                          </div>
                          <div className="space-y-4">
                            <Input
                              name={`offer.${currentOfferIndex}.cta_text`}
                              placeholder="e.g. Book a Demo, Get Started"
                              label={
                                <>
                                  CTA Button Text{" "}
                                  <span className="text-zinc-500">
                                    (optional)
                                  </span>
                                </>
                              }
                              disabled={isViewOnly}
                            />
                            <Input
                              name={`offer.${currentOfferIndex}.cta_url`}
                              placeholder="https://your-landing-page.com"
                              label={
                                <>
                                  CTA URL{" "}
                                  <span className="text-zinc-500">
                                    (optional)
                                  </span>
                                </>
                              }
                              disabled={isViewOnly}
                            />

                            {values.isSameOfferForAllMessages ? (
                              <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                <MultiSelectBadge
                                  name="includeCtaInMessage"
                                  labels={LINKEDIN_MESSAGE_SEQUENCE}
                                  label="Include CTA in these LinkedIn messages:"
                                  disabled={isViewOnly}
                                />
                              </div>
                            ) : (
                              <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                  <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                  <p className="text-xs text-zinc-400">
                                    You're using individual offers for each
                                    message. Please add CTA details for each
                                    message separately. If no CTA details are
                                    provided for a message, no CTA will be
                                    included when generating that message.
                                  </p>
                                </div>
                              </div>
                            )}

                            <div className="mt-2 flex items-start">
                              <div className="mr-2 mt-0.5 flex-shrink-0">
                                <Info className="h-4 w-4 text-emerald-500" />
                              </div>
                              <p className="text-xs text-zinc-400">
                                {values.isSameOfferForAllMessages
                                  ? "Select which messages should include this CTA. The same link will be used across all selected messages."
                                  : "This CTA will only be included in the message if you provide both text and URL."}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </FieldArray>
          </div>

          <button type="submit" className="hidden">
            Submit
          </button>
        </div>
      </Form>
    </FormikProvider>
  );
}
