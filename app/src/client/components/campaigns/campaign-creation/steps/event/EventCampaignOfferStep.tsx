"use client";

import React from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Tuple } from "@/common/utils/types";
import {
  EventCampaignOfferForm,
  EventCampaignOfferFormValues,
  eventCampaignOfferValidationSchema,
  EventFormCampaignOffer,
} from "@/client/components/campaigns/campaign-creation/steps/event/EventCampaignOfferForm";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { useFormikWithContext } from "@/client/components/campaigns/campaign-creation/hooks/useFormikWithContext";
import { CampaignOffer } from "@reachpilot-ai/db";

// Define the type for our offer to avoid TypeScript errors
interface EventCampaignOfferType extends CampaignOffer {
  details: string;
  benefits?: string | null;
  social_proof?: string | null;
  cta_text?: string | null;
  cta_url?: string | null;
  attach_file_url?: string | null;
  embed_image_url?: string | null;
  speaker_information?: string;
  event_location_and_timing?: string;
}

export const LINKEDIN_MESSAGE_SEQUENCE = [
  "Intro email",
  "First Follow-up",
  "2nd Follow-up",
  "Last Email",
];

export function EventCampaignOfferStep() {
  const {
    data: { campaign },
    mutations: { updateCampaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  const formik = useFormikWithContext<EventCampaignOfferFormValues>({
    initialValues: {
      offer: campaign.offer.map<EventFormCampaignOffer>((offerData, index) => {
        // Cast to our extended type
        const offer = offerData as EventCampaignOfferType;

        if (index === 0) {
          // Find other offers with properties for fallbacks
          const otherOfferWithImage = !offer.embed_image_url
            ? (campaign.offer.find(
                (o, i) =>
                  i !== 0 && (o as EventCampaignOfferType).embed_image_url,
              ) as EventCampaignOfferType)
            : null;

          const otherOfferWithAttachment = !offer.attach_file_url
            ? (campaign.offer.find(
                (o, i) =>
                  i !== 0 && (o as EventCampaignOfferType).attach_file_url,
              ) as EventCampaignOfferType)
            : null;

          const otherOfferWithCtaText = !offer.cta_text
            ? (campaign.offer.find(
                (o, i) => i !== 0 && (o as EventCampaignOfferType).cta_text,
              ) as EventCampaignOfferType)
            : null;

          const otherOfferWithCtaUrl = !offer.cta_url
            ? (campaign.offer.find(
                (o, i) => i !== 0 && (o as EventCampaignOfferType).cta_url,
              ) as EventCampaignOfferType)
            : null;

          return {
            details: offer.details || "",
            benefits: offer.benefits || "",
            social_proof: offer.social_proof || "",
            cta_text: otherOfferWithCtaText?.cta_text || offer.cta_text || "",
            cta_url: otherOfferWithCtaUrl?.cta_url || offer.cta_url || "",
            attach_file_url:
              otherOfferWithAttachment?.attach_file_url ||
              offer.attach_file_url ||
              "",
            embed_image_url:
              otherOfferWithImage?.embed_image_url ||
              offer.embed_image_url ||
              "",
            includeCtaInEmail: !!offer.cta_url && !!offer.cta_text,
            includeImageInEmail: !!offer.embed_image_url,
            includeAttachmentInEmail: !!offer.attach_file_url,
            speaker_information: offer.speaker_information,
            event_location_and_timing: offer.event_location_and_timing,
          };
        }
        return {
          details: offer.details || "",
          benefits: offer.benefits || "",
          social_proof: offer.social_proof || "",
          cta_text: offer.cta_text || "",
          cta_url: offer.cta_url || "",
          attach_file_url: offer.attach_file_url || "",
          embed_image_url: offer.embed_image_url || "",
          includeCtaInEmail: !!offer.cta_url && !!offer.cta_text,
          includeImageInEmail: !!offer.embed_image_url,
          includeAttachmentInEmail: !!offer.attach_file_url,
          speaker_information: offer.speaker_information,
          event_location_and_timing: offer.event_location_and_timing,
        };
      }) as Tuple<EventFormCampaignOffer, 4>,
      isSameOfferForAllEmails: !campaign.offer.some(
        (offerData) =>
          (offerData as EventCampaignOfferType).details !==
          (campaign.offer[0] as EventCampaignOfferType).details,
      ),
      currentOfferIndex: 0,
    },
    validationSchema: eventCampaignOfferValidationSchema,
    onSubmit: async (values) => {
      let offer: Tuple<CampaignOffer, 4>;
      if (values.isSameOfferForAllEmails) {
        const initialOffer = values.offer[0];
        // @ts-expect-error fix this when we enable event campaigns
        offer = new Array(4).fill(0).map((_, index) => {
          const offer = values.offer[index];

          return {
            ...initialOffer,
            cta_text: offer.includeCtaInEmail
              ? initialOffer.cta_text
              : undefined,
            cta_url: offer.includeCtaInEmail ? initialOffer.cta_url : undefined,
            embed_image_url: offer.includeImageInEmail
              ? initialOffer.embed_image_url
              : undefined,
            attach_file_url: offer.includeAttachmentInEmail
              ? initialOffer.attach_file_url
              : undefined,
          };
        }) as Tuple<EventFormCampaignOffer, 4>;
      } else {
        // @ts-expect-error fix this when we enable event campaigns
        offer = values.offer.map((offer) =>
          Object.entries(offer).reduce(
            (acc, [key, value]) => {
              if (value) {
                acc[key] = value;
              }
              return acc;
            },
            {} as Record<string, string | boolean | undefined>,
          ),
        ) as Tuple<EventFormCampaignOffer, 4>;
      }

      await updateCampaign({
        id: campaign.id,
        offer,
      });
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#050507] md:flex-row">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <CampaignCreationHeader
          title="Event Campaign Offer"
          subtext="In this section, describe your event details, speakers, and registration information that we can use to craft personalized email invitations. We send up to 4 emails unless we receive a response. If you want to set up different content for each email, toggle to 'Unique per email'."
        />

        <EventCampaignOfferForm formik={formik} isViewOnly={isViewOnly} />
      </div>
    </div>
  );
}
