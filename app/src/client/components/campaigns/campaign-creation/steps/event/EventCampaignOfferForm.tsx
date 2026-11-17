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
import { FileUpload } from "@/client/components/forms/components/FileUpload";
import { MultiSelectBadge } from "@/client/components/forms/components/MultiSelectBadge";
import { EMAIL_SEQUENCE } from "@/client/components/campaigns/campaign-creation/steps/one-click/campaign-offer/CampaignOfferForm";

// Set all fields as optional except for details
export const eventFormCampaignOffer = z.object({
  details: z.string().trim().min(1),
  benefits: z.string().trim(),
  social_proof: z.string().trim(),
  cta_text: z.string().trim().optional(),
  cta_url: z.string().trim().optional(),
  embed_image_url: z.string().trim().optional(),
  attach_file_url: z.string().trim().optional(),
  includeCtaInEmail: z.boolean(),
  includeImageInEmail: z.boolean(),
  includeAttachmentInEmail: z.boolean(),
  speaker_information: z.string().trim().optional(),
  event_location_and_timing: z.string().trim().optional(),
});
export type EventFormCampaignOffer = z.infer<typeof eventFormCampaignOffer>;

const formValues = z
  .object({
    offer: z.tuple([
      eventFormCampaignOffer,
      eventFormCampaignOffer,
      eventFormCampaignOffer,
      eventFormCampaignOffer,
    ]),
    isSameOfferForAllEmails: z.boolean(),
    currentOfferIndex: z.number(),
  })
  .superRefine((data, ctx) => {
    if (data.isSameOfferForAllEmails) {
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

export type EventCampaignOfferFormValues = z.infer<typeof formValues>;

export const eventCampaignOfferValidationSchema =
  toFormikValidationSchema(formValues);

export type EventCampaignOfferFormProps = {
  isViewOnly?: boolean;
  formik: FormikProps<EventCampaignOfferFormValues>;
};

export function EventCampaignOfferForm({
  formik,
  isViewOnly,
}: EventCampaignOfferFormProps) {
  const { values, setFieldValue } = formik;

  const currentOfferIndex = values.isSameOfferForAllEmails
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
                onClick={() => setFieldValue("isSameOfferForAllEmails", true)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  values.isSameOfferForAllEmails
                    ? "bg-[#1e1e24] text-white"
                    : "text-zinc-400"
                }`}
                disabled={isViewOnly}>
                Same offer for all emails
              </button>
              <button
                type="button"
                onClick={() => setFieldValue("isSameOfferForAllEmails", false)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  !values.isSameOfferForAllEmails
                    ? "bg-[#1e1e24] text-white"
                    : "text-zinc-400"
                }`}
                disabled={isViewOnly}>
                <Mail className="mr-1.5 inline h-4 w-4 text-emerald-500" />
                Unique per email
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-[#0c0c0f]/90 shadow-2xl shadow-black/40 backdrop-blur-sm">
            <div className="border-b border-zinc-800/80 bg-gradient-to-r from-[#141419] to-[#0a0a0e] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-medium text-white">
                    {values.isSameOfferForAllEmails
                      ? "Campaign Offer"
                      : `${EMAIL_SEQUENCE[values.currentOfferIndex]} Content`}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    {values.isSameOfferForAllEmails
                      ? "Configure your campaign offer details"
                      : `Customize your ${EMAIL_SEQUENCE[values.currentOfferIndex].toLowerCase()} content`}
                  </p>
                </div>

                {!values.isSameOfferForAllEmails &&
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
                      Email
                    </Button>
                  )}
              </div>

              {!values.isSameOfferForAllEmails && (
                <div className="mt-4 flex overflow-x-auto border-b border-zinc-800/60 bg-gradient-to-r from-[#12121a]/90 to-[#0e0e14]/90 p-1.5 backdrop-blur-md">
                  {EMAIL_SEQUENCE.map((email, index) => (
                    <Button
                      variant="outline"
                      type="button"
                      key={email}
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
                        <span className="text-sm font-medium">{email}</span>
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
                              Event Details (such as webinars, conferences, etc)
                            </h2>
                            <p className="mt-0.5 text-sm text-zinc-400">
                              Add details about your event
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-6 p-5">
                        <Textarea
                          label="Event Topic Details"
                          name={`offer.${currentOfferIndex}.details`}
                          className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                          placeholder="Describe your campaign and why leads should care about your product or service..."
                          disabled={isViewOnly}
                        />

                        <Textarea
                          label="Speaker Information"
                          name={`offer.${currentOfferIndex}.speaker_information`}
                          className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                          placeholder="Provide information about the speakers, their expertise and background..."
                          subLabel={
                            <div className="mt-2 flex items-start">
                              <div className="mr-2 mt-0.5 flex-shrink-0">
                                <ThumbsUp className="h-4 w-4 text-emerald-500" />
                              </div>
                              <p className="text-xs text-zinc-400">
                                Include speaker's credentials, expertise, and
                                any notable achievements to establish
                                credibility
                              </p>
                            </div>
                          }
                          disabled={isViewOnly}
                        />

                        <Textarea
                          label="Event Location and Timing"
                          name={`offer.${currentOfferIndex}.event_location_and_timing`}
                          className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                          placeholder="Provide details about when and where the event will take place..."
                          subLabel={
                            <div className="mt-2 flex items-start">
                              <div className="mr-2 mt-0.5 flex-shrink-0">
                                <Award className="h-4 w-4 text-emerald-500" />
                              </div>
                              <p className="text-xs text-zinc-400">
                                Include date, time, duration, and
                                platform/location information for the event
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
                              Registration & Media
                            </h2>
                            <p className="mt-0.5 text-sm text-zinc-400">
                              Configure your registration link and add media
                              elements
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6 p-5">
                        <div className="space-y-4">
                          <div className="block text-sm font-medium text-zinc-300">
                            Registration Link
                          </div>
                          <div className="space-y-4">
                            <Input
                              name={`offer.${currentOfferIndex}.cta_text`}
                              placeholder="e.g. Book a Demo, Get Started"
                              label={
                                <>
                                  Registration Button Text{" "}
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
                                  Registration URL{" "}
                                  <span className="text-zinc-500">
                                    (optional)
                                  </span>
                                </>
                              }
                              disabled={isViewOnly}
                            />

                            {values.isSameOfferForAllEmails ? (
                              <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                <MultiSelectBadge
                                  name="offer"
                                  objectField="includeCtaInEmail"
                                  labels={EMAIL_SEQUENCE}
                                  label="Include CTA in these emails:"
                                  disabled={isViewOnly}
                                />
                              </div>
                            ) : (
                              <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                  <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                  <p className="text-xs text-zinc-400">
                                    You're using individual offers for each
                                    email. Please add CTA details for each email
                                    separately. If no CTA details are provided
                                    for an email, no CTA will be included when
                                    generating that email.
                                  </p>
                                </div>
                              </div>
                            )}

                            <div className="mt-2 flex items-start">
                              <div className="mr-2 mt-0.5 flex-shrink-0">
                                <Info className="h-4 w-4 text-emerald-500" />
                              </div>
                              <p className="text-xs text-zinc-400">
                                {values.isSameOfferForAllEmails
                                  ? "Select which emails should include this CTA. The same link will be used across all selected emails."
                                  : "This CTA will only be included in the email if you provide both text and URL."}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 border-t border-zinc-800/60 pt-5">
                          <div className="mb-4 block text-sm font-medium text-zinc-300">
                            Media Elements
                          </div>
                          <div className="grid grid-cols-1 gap-5">
                            <FileUpload
                              previewMode="image"
                              name={`offer.${currentOfferIndex}.embed_image_url`}
                              label="Embed Image"
                              buttonText="Add Image"
                              subLabel={
                                values.isSameOfferForAllEmails ? (
                                  <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                    <MultiSelectBadge
                                      name="offer"
                                      objectField="includeImageInEmail"
                                      labels={EMAIL_SEQUENCE}
                                      label="Include image in these emails:"
                                      disabled={isViewOnly}
                                    />
                                  </div>
                                ) : (
                                  <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                    <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                      <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                      <p className="text-xs text-zinc-400">
                                        You're using individual offers for each
                                        email. Please add images to each email
                                        separately. Only emails with images will
                                        include them when generated.
                                      </p>
                                    </div>
                                  </div>
                                )
                              }
                              disabled={isViewOnly}
                            />

                            <FileUpload
                              name={`offer.${currentOfferIndex}.attach_file_url`}
                              label="Attachment"
                              buttonText="Attach File"
                              subLabel={
                                values.isSameOfferForAllEmails ? (
                                  <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                    <MultiSelectBadge
                                      name="offer"
                                      objectField="includeAttachmentInEmail"
                                      labels={EMAIL_SEQUENCE}
                                      label="Include attachment in these emails:"
                                      disabled={isViewOnly}
                                    />
                                  </div>
                                ) : (
                                  <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                    <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                      <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                      <p className="text-xs text-zinc-400">
                                        You're using individual offers for each
                                        email. Please add attachments to each
                                        email separately. Only emails with
                                        attachments will include them when
                                        generated.
                                      </p>
                                    </div>
                                  </div>
                                )
                              }
                              disabled={isViewOnly}
                            />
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
