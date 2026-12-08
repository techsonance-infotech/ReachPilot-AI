"use client";

import React from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import {
  FormLinkedInCampaignOffer,
  LinkedInCampaignOfferForm,
  LinkedInCampaignOfferFormValues,
  linkedInCampaignOfferValidationSchema,
} from "@/client/components/campaigns/campaign-creation/steps/linkedin/LinkedInCampaignOfferForm";
import { Tuple } from "@/common/utils/types";
import { useFormikWithContext } from "@/client/components/campaigns/campaign-creation/hooks/useFormikWithContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { CampaignOffer } from "@reachpilot-ai/db";

// Define type for LinkedIn campaign offer
interface LinkedInCampaignOfferType extends CampaignOffer {
  details: string;
  benefits?: string | null;
  social_proof?: string | null;
  cta_text?: string | null;
  cta_url?: string | null;
}

export const LINKEDIN_MESSAGE_SEQUENCE = [
  "Connection Request",
  "First Follow-up",
  "2nd Follow-up",
  "Last Message",
];

export function LinkedInCampaignOfferStep() {
  const {
    data: { campaign },
    mutations: { updateCampaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  const formik = useFormikWithContext<LinkedInCampaignOfferFormValues>({
    initialValues: {
      offer: campaign.offer.map<FormLinkedInCampaignOffer>(
        (offerData, index) => {
          // Cast to our extended type
          const offer = offerData as LinkedInCampaignOfferType;

          if (index === 0) {
            const otherOfferWithCtaText = !offer.cta_text
              ? (campaign.offer.find(
                  (o, i) =>
                    i !== 0 && (o as LinkedInCampaignOfferType).cta_text,
                ) as LinkedInCampaignOfferType | undefined)
              : null;

            const otherOfferWithCtaUrl = !offer.cta_url
              ? (campaign.offer.find(
                  (o, i) => i !== 0 && (o as LinkedInCampaignOfferType).cta_url,
                ) as LinkedInCampaignOfferType | undefined)
              : null;

            return {
              details: offer.details || "",
              benefits: offer.benefits || "",
              social_proof: offer.social_proof || "",
              cta_text: otherOfferWithCtaText?.cta_text || offer.cta_text || "",
              cta_url: otherOfferWithCtaUrl?.cta_url || offer.cta_url || "",
              includeCtaInMessage: !!offer.cta_url && !!offer.cta_text,
            };
          }
          return {
            details: offer.details || "",
            benefits: offer.benefits || "",
            social_proof: offer.social_proof || "",
            cta_text: offer.cta_text || "",
            cta_url: offer.cta_url || "",
            includeCtaInMessage: !!offer.cta_url && !!offer.cta_text,
          };
        },
      ) as Tuple<FormLinkedInCampaignOffer, 4>,
      isSameOfferForAllMessages: !campaign.offer.some(
        (offerData) =>
          (offerData as LinkedInCampaignOfferType).details !==
          (campaign.offer[0] as LinkedInCampaignOfferType).details,
      ),
      currentOfferIndex: 0,
    },
    validationSchema: linkedInCampaignOfferValidationSchema,
    onSubmit: async (values) => {
      let offer: Tuple<CampaignOffer, 4>;
      if (values.isSameOfferForAllMessages) {
        const initialOffer = values.offer[0];
        // @ts-expect-error not sure what to do here
        offer = new Array(4).fill(0).map((_, index) => {
          const offer = values.offer[index];

          return {
            ...initialOffer,
            cta_text: offer.includeCtaInMessage
              ? initialOffer.cta_text
              : undefined,
            cta_url: offer.includeCtaInMessage
              ? initialOffer.cta_url
              : undefined,
          };
        }) as Tuple<FormLinkedInCampaignOffer, 4>;
      } else {
        // @ts-expect-error not sure what to do here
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
        ) as Tuple<FormLinkedInCampaignOffer, 4>;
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
          title="LinkedIn Campaign Offer"
          subtext="In this campaign offer, describe your product/service offer, CTA and other details that we can use to craft perfect personalized LinkedIn messages. We send up to 4 messages unless we receive a response. If you want to set up different offers for each message, toggle to 'Unique per message'."
        />

        <LinkedInCampaignOfferForm formik={formik} isViewOnly={isViewOnly} />
      </div>
    </div>
  );
}
