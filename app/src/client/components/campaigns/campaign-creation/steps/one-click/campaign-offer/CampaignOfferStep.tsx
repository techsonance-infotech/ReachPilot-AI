"use client";

import React, { useEffect, useState } from "react";
import {
  CampaignOfferForm,
  CampaignOfferFormValues,
  FormCampaignOffer,
  campaignOfferValidationSchema,
} from "@/client/components/campaigns/campaign-creation/steps/one-click/campaign-offer/CampaignOfferForm";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Tuple } from "@/common/utils/types";
import { useFormikWithContext } from "@/client/components/campaigns/campaign-creation/hooks/useFormikWithContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { CampaignOffer, isLinkedInCampaignType } from "@reachpilot-ai/db";
import { useGenerateBulkTestEmails } from "@/client/api/mutations/email-test-prompts";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useQuery } from "@tanstack/react-query";
import log from "@/client/utils/log";
import { Info } from "lucide-react";

// Extended type for campaign offer that includes the new fields
interface ExtendedCampaignOffer extends CampaignOffer {
  description?: string | null;
  // Only use snake_case to match the LLM schema
  buyer_personas: Array<{
    job_titles: string[];
    persona_name: string;
    challenges: string[];
    solutions: string[];
    tantalizing_offers: string[];
  }>;
  // Only use snake_case for social proof
  social_proof_points?: string[] | null;
}

// Type definition for a buyer persona
interface BuyerPersona {
  job_titles: string[];
  persona_name: string;
  challenges: string[];
  solutions: string[];
  tantalizing_offers: string[];
}

// Type that represents what we're actually sending to the API
type SubmittableOffer = {
  details: string;
  cta_text?: string;
  cta_url?: string;
  embed_image_url?: string;
  attach_file_url?: string;
  // Custom fields for submission only - these will be stored in the DB as-is
  buyer_personas?: Array<{
    job_titles: string[];
    persona_name: string;
    challenges: string[];
    solutions: string[];
    tantalizing_offers: string[];
  }>;
  social_proof_points?: string[];
};

export function CampaignOfferStep() {
  const {
    data: { campaign },
    state: { isViewOnly },
    mutations: { updateCampaign, searchLeads, updateCampaignMetadataField },
  } = useCampaignCreationContext();

  const { data: testEmails } = useQuery({
    ...campaignApi.single(campaign!.id)._ctx.emailPrompts(),
  });

  // Add the generate bulk test emails mutation
  const { mutateAsync: generateBulkTestEmails } = useGenerateBulkTestEmails();

  // Add a ref to track submission status
  const isSubmittingRef = React.useRef(false);

  // Use our custom hook to create the formik instance and register the submit function
  const formik = useFormikWithContext<CampaignOfferFormValues>({
    initialValues: {
      offer: campaign.offer.map<FormCampaignOffer>((offerData) => {
        // Cast the offer to our extended type to access the new fields
        const offer = offerData as ExtendedCampaignOffer;

        // Find the first email with CTA data to use for form population
        const offerWithCtaData = campaign.offer.find(
          (o) =>
            (o as ExtendedCampaignOffer).cta_text ||
            (o as ExtendedCampaignOffer).cta_url,
        ) as ExtendedCampaignOffer | undefined;

        // Extract buyer personas from the data
        const buyerPersonasKey = "buyer_personas";
        const buyerPersonasFromData =
          (offer[
            buyerPersonasKey as keyof typeof offer
          ] as unknown as BuyerPersona[]) || [];

        // Extract social proof points from the data
        const campaignSocialProofs = offer.social_proof_points || [];

        // Ensure each persona has all required fields
        const updatedBuyerPersonas = buyerPersonasFromData.map(
          (persona: BuyerPersona) => {
            const tantalizing_offers = persona.tantalizing_offers || [];
            return {
              job_titles: persona.job_titles || [""],
              persona_name: persona.persona_name || "",
              challenges:
                Array.isArray(persona.challenges) &&
                persona.challenges.length > 0
                  ? [
                      ...persona.challenges.slice(0, 3),
                      ...Array(Math.max(0, 3 - persona.challenges.length)).fill(
                        "",
                      ),
                    ]
                  : ["", "", ""],
              solutions:
                Array.isArray(persona.solutions) && persona.solutions.length > 0
                  ? [
                      ...persona.solutions.slice(0, 3),
                      ...Array(Math.max(0, 3 - persona.solutions.length)).fill(
                        "",
                      ),
                    ]
                  : ["", "", ""],
              tantalizing_offers:
                Array.isArray(tantalizing_offers) &&
                tantalizing_offers.length > 0
                  ? [
                      ...tantalizing_offers.slice(0, 3),
                      ...Array(Math.max(0, 3 - tantalizing_offers.length)).fill(
                        "",
                      ),
                    ]
                  : ["", "", ""],
            };
          },
        );

        // Ensure we have at least one buyer persona with tantalizing offers
        const buyer_personas =
          updatedBuyerPersonas.length > 0
            ? updatedBuyerPersonas
            : [
                {
                  job_titles: [""],
                  persona_name: "",
                  challenges: ["", "", ""],
                  solutions: ["", "", ""],
                  tantalizing_offers: ["", "", ""],
                },
              ];

        // Pad the array to exactly 3 elements if needed
        while (buyer_personas.length < 3) {
          buyer_personas.push({
            job_titles: [""],
            persona_name: "",
            challenges: ["", "", ""],
            solutions: ["", "", ""],
            tantalizing_offers: ["", "", ""],
          });
        }

        // Format social proofs
        const social_proof_points =
          campaignSocialProofs.length > 0
            ? [
                ...campaignSocialProofs.slice(0, 3),
                ...Array(Math.max(0, 3 - campaignSocialProofs.length)).fill(""),
              ]
            : ["", "", ""];

        return {
          details: offer.details || offer.description || "",
          cta_text: offerWithCtaData?.cta_text || "",
          cta_url: offerWithCtaData?.cta_url || "",
          embed_image_url: offer.embed_image_url || "",
          attach_file_url: offer.attach_file_url || "",
          includeCtaInEmail: Boolean(offer.cta_text || offer.cta_url),
          includeImageInEmail: Boolean(offer.embed_image_url),
          includeAttachmentInEmail: Boolean(offer.attach_file_url),
          buyer_personas,
          social_proof_points,
          speaker_information: offer.speaker_information || "",
          event_location_and_timing: offer.event_location_and_timing || "",
        };
      }) as Tuple<FormCampaignOffer, 4>,
      isSameOfferForAllEmails: !campaign.offer.some(
        (offer) =>
          (offer as ExtendedCampaignOffer).details !==
          (campaign.offer[0] as ExtendedCampaignOffer).details,
      ),
      currentOfferIndex: 0,
    },
    validationSchema: campaignOfferValidationSchema,
    onSubmit: async (values) => {
      // Prevent multiple simultaneous submissions
      if (isSubmittingRef.current) {
        return;
      }

      // Set submitting flag
      isSubmittingRef.current = true;

      try {
        // Create a properly typed array with 4 elements
        const offerArray: SubmittableOffer[] = [];

        if (values.isSameOfferForAllEmails) {
          const initialOffer = values.offer[0];

          // Helper function to convert possibly null values to undefined
          const stringOrUndefined = (
            value: string | null | undefined,
          ): string | undefined => {
            if (value === null || value === undefined) {
              return undefined;
            }
            return value || undefined;
          };

          // Use the first offer's CTA data for all emails (CTA text and URL are independent)
          // const offerWithCtaTextAndUrl = values.offer.find(
          //   (offer) => offer.cta_text || offer.cta_url,
          // ) || values.offer[0];

          // Create 4 copies of the offer with appropriate flags
          for (let i = 0; i < 4; i++) {
            const emailOffer = values.offer[i];
            const originalOffer = campaign.offer[i] as ExtendedCampaignOffer;

            // Make a deep copy of the original offer to preserve all fields
            const preservedOffer = JSON.parse(JSON.stringify(originalOffer));

            // Format buyer personas properly with snake_case keys for the backend
            const buyer_personas = (initialOffer.buyer_personas || []).map(
              (persona) => ({
                job_titles: persona.job_titles || [""],
                persona_name: persona.persona_name,
                challenges: persona.challenges.filter(Boolean),
                solutions: persona.solutions.filter(Boolean),
                tantalizing_offers: persona.tantalizing_offers.filter(Boolean),
              }),
            );

            // Format social proof points properly
            const social_proof_points =
              initialOffer.social_proof_points.filter(Boolean);

            offerArray.push({
              // Start with all original fields to keep everything
              ...preservedOffer,
              // Update only specific fields from the form
              details: initialOffer.details || initialOffer.description || "",
              description: initialOffer.details || "",
              // Conditionally include CTA based on includeCtaInEmail flag
              cta_text: emailOffer.includeCtaInEmail
                ? stringOrUndefined(initialOffer.cta_text)
                : null,
              cta_url: emailOffer.includeCtaInEmail
                ? stringOrUndefined(initialOffer.cta_url)
                : null,
              embed_image_url: emailOffer.includeImageInEmail
                ? (stringOrUndefined(initialOffer.embed_image_url) as
                    | string
                    | undefined)
                : undefined,
              attach_file_url: emailOffer.includeAttachmentInEmail
                ? (stringOrUndefined(initialOffer.attach_file_url) as
                    | string
                    | undefined)
                : undefined,
              // Always include buyer_personas and social_proof_points in the update
              buyer_personas,
              social_proof_points,
              speaker_information: initialOffer.speaker_information || "",
              event_location_and_timing:
                initialOffer.event_location_and_timing || "",
            });
          }
        } else {
          // Process each offer independently
          values.offer.forEach((offerItem, index) => {
            const originalOffer = campaign.offer[
              index
            ] as ExtendedCampaignOffer;

            // Make a deep copy of the original offer to preserve all fields
            const preservedOffer = JSON.parse(JSON.stringify(originalOffer));

            // Format buyer personas properly with snake_case keys for the backend
            const buyer_personas = (offerItem.buyer_personas || []).map(
              (persona) => ({
                job_titles: persona.job_titles || [""],
                persona_name: persona.persona_name,
                challenges: persona.challenges.filter(Boolean),
                solutions: persona.solutions.filter(Boolean),
                tantalizing_offers: persona.tantalizing_offers.filter(Boolean),
              }),
            );

            // Format social proof points properly
            const social_proof_points =
              offerItem.social_proof_points.filter(Boolean);

            offerArray.push({
              // Start with all original fields to keep everything
              ...preservedOffer,
              // Update only specific fields from the form
              details: offerItem.details || offerItem.description || "",
              cta_text:
                offerItem.includeCtaInEmail && offerItem.cta_text
                  ? (offerItem.cta_text as string | undefined)
                  : null,
              cta_url:
                offerItem.includeCtaInEmail && offerItem.cta_url
                  ? (offerItem.cta_url as string | undefined)
                  : null,
              embed_image_url: offerItem.embed_image_url
                ? (offerItem.embed_image_url as string | undefined)
                : undefined,
              attach_file_url: offerItem.attach_file_url
                ? (offerItem.attach_file_url as string | undefined)
                : undefined,
              // Always include buyer_personas and social_proof_points in the update
              buyer_personas,
              social_proof_points,
              speaker_information: offerItem.speaker_information || "",
              event_location_and_timing:
                offerItem.event_location_and_timing || "",
            });
          });
        }

        // Use type assertion to tell TypeScript that we have exactly 4 elements
        const offer = offerArray as unknown as Tuple<CampaignOffer, 4>;

        await updateCampaign({
          id: campaign.id,
          offer,
        });

        const existingUserAddedPersonas =
          campaign.campaign_company.buyer_personas.filter(
            (persona) => persona.isUserAdded,
          );

        const jobTitles = new Set<string>();

        for (const offer of values.offer) {
          for (const buyerPersona of offer.buyer_personas || []) {
            for (const jobTitle of buyerPersona.job_titles) {
              if (jobTitle) {
                jobTitles.add(jobTitle);
              }
            }
          }
        }

        // Create sorted arrays for comparison
        const newJobTitles = Array.from(jobTitles).sort((a, b) =>
          a.localeCompare(b),
        );
        const existingJobTitles = (
          campaign.campaign_company.job_titles || []
        )?.sort((a, b) => a.localeCompare(b));

        // Check if job titles have changed by comparing arrays
        const jobTitlesChanged =
          newJobTitles.toString() !== existingJobTitles.toString();

        // Only search leads if job titles have changed
        if (jobTitlesChanged) {
          // Search leads based on the updated job titles
          await searchLeads({
            jobTitles: newJobTitles,
            companySizes: campaign.campaign_company.company_sizes ?? [],
            jobSeniorities: campaign.campaign_company.job_seniorities ?? [],
            personLocations: campaign.campaign_company.locations ?? [],
            organizationLocations:
              campaign.campaign_company.organization_locations ?? [],
            includeSimilarTitles:
              campaign.campaign_company.include_similar_titles ?? false,
            includeLeadsOnlyFromAccountFits: !!campaign.account_fit_analysis,
            existingUserAddedPersonas,
          });
        }

        const hasNoAbTestsGenerated =
          Object.keys(
            campaign?.metadata?.wizard?.steps?.abTesting?.preview ?? {},
          ).length === 0;
        if ((hasNoAbTestsGenerated || formik.dirty) && testEmails) {
          const jobTitle =
            values.offer[0].buyer_personas?.[0]?.persona_name || "";

          try {
            // This will start sequential generation in the background
            await generateBulkTestEmails({
              campaignId: campaign.id,
              job_title: jobTitle,
              emailType: "send_email_1", // Initial email type
              enhanceWithPerplexity: true, // Enable deep research for one-click campaigns
            });
          } catch (error) {
            log.error("Error starting bulk test emails generation:", {
              error,
              jobTitle,
              campaignId: campaign.id,
            });
          }
        }
      } finally {
        // Reset submitting flag after a slight delay to prevent rapid double-clicks
        setTimeout(() => {
          isSubmittingRef.current = false;
        }, 500);
      }
    },
  });

  // Add this effect to sync Formik with latest campaign.offer
  useEffect(() => {
    if (!formik.values.isSameOfferForAllEmails) {
      const newInitialValues = {
        offer: campaign.offer.map<FormCampaignOffer>((offerData) => {
          const offer = offerData as ExtendedCampaignOffer;

          const buyerPersonasFromData = offer.buyer_personas;
          const campaignSocialProofs = offer.social_proof_points || [];
          const updatedBuyerPersonas = buyerPersonasFromData.map(
            (persona: BuyerPersona) => {
              const tantalizing_offers = persona.tantalizing_offers || [];
              return {
                job_titles: persona.job_titles || [""],
                persona_name: persona.persona_name || "",
                challenges:
                  Array.isArray(persona.challenges) &&
                  persona.challenges.length > 0
                    ? [
                        ...persona.challenges.slice(0, 3),
                        ...Array(
                          Math.max(0, 3 - persona.challenges.length),
                        ).fill(""),
                      ]
                    : ["", "", ""],
                solutions:
                  Array.isArray(persona.solutions) &&
                  persona.solutions.length > 0
                    ? [
                        ...persona.solutions.slice(0, 3),
                        ...Array(
                          Math.max(0, 3 - persona.solutions.length),
                        ).fill(""),
                      ]
                    : ["", "", ""],
                tantalizing_offers:
                  Array.isArray(tantalizing_offers) &&
                  tantalizing_offers.length > 0
                    ? [
                        ...tantalizing_offers.slice(0, 3),
                        ...Array(
                          Math.max(0, 3 - tantalizing_offers.length),
                        ).fill(""),
                      ]
                    : ["", "", ""],
              };
            },
          );
          const buyer_personas =
            updatedBuyerPersonas.length > 0
              ? updatedBuyerPersonas
              : [
                  {
                    job_titles: [""],
                    persona_name: "",
                    challenges: ["", "", ""],
                    solutions: ["", "", ""],
                    tantalizing_offers: ["", "", ""],
                  },
                ];
          while (buyer_personas.length < 3) {
            buyer_personas.push({
              job_titles: [""],
              persona_name: "",
              challenges: ["", "", ""],
              solutions: ["", "", ""],
              tantalizing_offers: ["", "", ""],
            });
          }
          const social_proof_points =
            campaignSocialProofs.length > 0
              ? [
                  ...campaignSocialProofs.slice(0, 3),
                  ...Array(Math.max(0, 3 - campaignSocialProofs.length)).fill(
                    "",
                  ),
                ]
              : ["", "", ""];
          return {
            details: offer.details || offer.description || "",
            cta_text: offerData?.cta_text || "",
            cta_url: offerData?.cta_url || "",
            embed_image_url: offer.embed_image_url || "",
            attach_file_url: offer.attach_file_url || "",
            includeCtaInEmail: Boolean(offer.cta_text || offer.cta_url),
            includeImageInEmail: Boolean(offer.embed_image_url),
            includeAttachmentInEmail: Boolean(offer.attach_file_url),
            buyer_personas,
            social_proof_points,
            speaker_information: offer.speaker_information || "",
            event_location_and_timing: offer.event_location_and_timing || "",
          };
        }) as Tuple<FormCampaignOffer, 4>,
        isSameOfferForAllEmails: false,
        currentOfferIndex: 0,
      };

      // Only update if the values have actually changed
      const currentValues = formik.values;
      const hasChanged =
        JSON.stringify(currentValues) !== JSON.stringify(newInitialValues);

      if (hasChanged) {
        formik.setValues(newInitialValues);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.isSameOfferForAllEmails]);

  // generate bulk test emails
  useEffect(() => {
    const hasNoAbTestsGenerated =
      Object.keys(campaign?.metadata?.wizard?.steps?.abTesting?.preview ?? {})
        .length === 0;

    if (
      hasNoAbTestsGenerated &&
      testEmails &&
      campaign?.offer?.[0]?.buyer_personas?.[0]?.persona_name
    ) {
      const jobTitle = campaign.offer[0].buyer_personas[0].persona_name;

      // Call bulk test API
      generateBulkTestEmails({
        campaignId: campaign.id,
        job_title: jobTitle,
        emailType: "send_email_1",
        enhanceWithPerplexity: true,
      }).catch((error) => {
        log.error("Error auto-generating bulk test emails:", {
          error,
          jobTitle,
          campaignId: campaign.id,
        });
      });
    }
  }, [
    campaign?.id,
    campaign?.metadata?.wizard?.steps?.abTesting?.preview,
    testEmails,
    campaign?.offer,
    generateBulkTestEmails,
  ]);

  // Determine if we should show the review note
  const [isNoteVisible] = useState(!campaign.metadata?.wizard?.reviewNoteShown);

  // Mark note as shown in metadata when component mounts (only for non-viewers)
  useEffect(() => {
    if (isNoteVisible && !isViewOnly) {
      updateCampaignMetadataField({
        campaignId: campaign.id,
        field: "wizard.reviewNoteShown",
        value: true,
      }).catch((error) => {
        log.error("Error updating review note shown status:", error);
      });
    }
  }, [campaign.id, isNoteVisible, isViewOnly, updateCampaignMetadataField]);

  return (
    <div className="flex min-h-screen flex-col bg-[#050507] md:flex-row">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <CampaignCreationHeader
          title="Campaign Offer"
          subtext="Create a compelling campaign offer by defining your buyer personas, their challenges, your solutions, and proof points. These details will help generate highly personalized emails tailored to your target audience."
        />

        {isNoteVisible && (
          <div className="mx-6 mb-6 overflow-hidden">
            <div className="animate-slideIn rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4 shadow-sm transition-all hover:border-yellow-500">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 flex-shrink-0 text-yellow-500" />
                <p className="text-sm leading-6 text-yellow-500">
                  These details are based on our initial research about the
                  company. Please review the details carefully and update them
                  as needed; it will be used for{" "}
                  {isLinkedInCampaignType(campaign.type) ? "message" : "email"}{" "}
                  generation.
                </p>
              </div>
            </div>
          </div>
        )}

        <CampaignOfferForm
          formik={formik}
          isViewOnly={isViewOnly}
          campaignId={campaign.id}
          campaignType={campaign.type}
          isFreeform={!!campaign.freeform_context_description}
        />
      </div>
    </div>
  );
}
