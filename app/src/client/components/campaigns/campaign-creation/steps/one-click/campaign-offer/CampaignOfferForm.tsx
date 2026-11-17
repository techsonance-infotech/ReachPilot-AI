"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Button } from "@/client/components/ui/button";
import { Form, FieldArray, FormikProvider, FormikProps } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { campaignOffer } from "@instasdr/db";
import { Textarea } from "@/client/components/forms/components/Textarea";
import {
  MessageSquare,
  ExternalLink,
  Info,
  Mail,
  Copy,
  Users,
  Target,
  Plus,
  Trash,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Upload,
} from "lucide-react";
import { FileUpload } from "@/client/components/forms/components/FileUpload";
import { MultiSelectBadge } from "@/client/components/forms/components/MultiSelectBadge";
import { useState, useEffect, useRef } from "react";
import { useDeletePersonaFromCampaignOffer } from "@/client/api/mutations/campaign";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";
import Loader from "@/client/components/Loader";
import { Badge } from "@/client/components/ui/badge";
import log from "@/client/utils/log";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";

export const EMAIL_SEQUENCE = [
  "Intro Email",
  "First Follow-up",
  "2nd Follow-up",
  "Last Email",
];
export const LINKEDIN_SEQUENCE = [
  "Initial Message",
  "First Follow-up",
  "2nd Follow-up",
  "Last Message",
];

// Define a buyer persona type that matches the backend schema
export const buyerPersona = z.object({
  job_titles: z.array(z.string().default("")),
  persona_name: z.string().default(""),
  challenges: z.array(z.string().default("")).length(3),
  solutions: z.array(z.string().default("")).length(3),
  tantalizing_offers: z.array(z.string().default("")).length(3),
});

export type BuyerPersona = z.infer<typeof buyerPersona>;

// Update the campaign offer to include the new fields and remove unnecessary ones
export const formCampaignOffer = campaignOffer
  .partial()
  .required({ details: true })
  .omit({ benefits: true, social_proof: true })
  .extend({
    includeCtaInEmail: z.boolean(),
    includeImageInEmail: z.boolean(),
    includeAttachmentInEmail: z.boolean(),
    details: z.string().default(""),
    buyer_personas: z.array(buyerPersona).min(1).max(3).optional(),
    social_proof_points: z.array(z.string().default("")).length(3),
    speaker_information: z.string().optional(),
    event_location_and_timing: z.string().optional(),
  });

export type FormCampaignOffer = z.infer<typeof formCampaignOffer>;

const formValues = z
  .object({
    offer: z.tuple([
      formCampaignOffer,
      formCampaignOffer,
      formCampaignOffer,
      formCampaignOffer,
    ]),
    isSameOfferForAllEmails: z.boolean(),
    currentOfferIndex: z.number(),
  })
  .superRefine((data, ctx) => {
    if (data.isSameOfferForAllEmails) {
      const details = String(data.offer[0]?.details || "");
      if (!details.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Required",
          path: ["offer", 0, "details"],
        });
      }
    } else {
      data.offer.forEach((offer, index) => {
        const details = String(offer?.details || "");
        if (!details.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Required",
            path: ["offer", index, "details"],
          });
        }
      });
    }
  });

export type CampaignOfferFormValues = z.infer<typeof formValues>;

export const campaignOfferValidationSchema =
  toFormikValidationSchema(formValues);

export type CampaignOfferFormProps = {
  isViewOnly?: boolean;
  formik: FormikProps<CampaignOfferFormValues>;
  campaignId: string;
  campaignType: string;
  isFreeform: boolean;
};

export function CampaignOfferForm({
  isViewOnly,
  formik,
  campaignType,
  isFreeform,
}: CampaignOfferFormProps) {
  const { values, setFieldValue } = formik;

  const [inputValues, setInputValues] = useState<{ [key: string]: string }>(
    () => {
      const initialValues: { [key: string]: string } = {};
      values.offer.forEach((offer, offerIndex) => {
        if (offer.buyer_personas) {
          for (
            let personaIndex = 0;
            personaIndex < offer.buyer_personas.length;
            personaIndex++
          ) {
            initialValues[`${offerIndex}-${personaIndex}`] = "";
          }
        }
      });
      return initialValues;
    },
  );

  const [personaToDelete, setPersonaToDelete] = useState<number | null>(null);

  const { isPending: isdeletingPersonaFromCampaignOffer } =
    useDeletePersonaFromCampaignOffer();

  const [expandedSection, setExpandedSection] =
    useState<string>("campaign-info");
  const [expandedPersonas, setExpandedPersonas] = useState<Set<number>>(
    new Set([0]),
  );

  // Force re-render state for debugging
  const [renderKey, setRenderKey] = useState(0);

  // Copy functionality state
  const [copySuccess, setCopySuccess] = useState(false);
  const [showPasteConfirmation, setShowPasteConfirmation] = useState(false);
  const [error, setError] = useState<string>("");

  // Function to paste campaign offer data from clipboard
  const pasteCampaignOfferData = async () => {
    // Clear any previous error messages
    setError("");

    try {
      // First try to read JSON data from clipboard
      try {
        const clipboardItems = await navigator.clipboard.read();
        // Check if clipboard has any items
        if (!clipboardItems || clipboardItems.length === 0) {
          setError("No data found in clipboard.");
          return;
        }

        let foundJsonData = false;

        for (const item of clipboardItems) {
          if (item.types.includes("text/html")) {
            try {
              const htmlBlob = await item.getType("text/html");
              const htmlText = await htmlBlob.text();

              // Look for our embedded JSON data in the HTML by ID
              const jsonMatch = htmlText.match(
                /id="campaign-json-data"[^>]*data-json="([^"]*)"/,
              );
              if (jsonMatch && jsonMatch[1]) {
                foundJsonData = true;
                const encodedJson = jsonMatch[1];
                const jsonText = decodeURIComponent(atob(encodedJson));
                const campaignOfferData = JSON.parse(jsonText);

                // Validate the data structure
                if (
                  !campaignOfferData.offer ||
                  !Array.isArray(campaignOfferData.offer)
                ) {
                  setError(
                    "Invalid campaign data format in clipboard. Please copy valid campaign data.",
                  );
                  return;
                }

                // Transform and load the data, adapting to current campaign type
                const transformedOffer = campaignOfferData.offer.map(
                  (offer: FormCampaignOffer, index: number) => {
                    // Base offer properties that are always compatible
                    const baseOffer = {
                      details: offer.details || "",
                      cta_text: offer.cta_text || "",
                      cta_url: offer.cta_url || "",
                      embed_image_url: offer.embed_image_url || "",
                      attach_file_url: offer.attach_file_url || "",
                      includeCtaInEmail: offer.includeCtaInEmail || false,
                      includeImageInEmail: offer.includeImageInEmail || false,
                      includeAttachmentInEmail:
                        offer.includeAttachmentInEmail || false,
                      social_proof_points: offer.social_proof_points || [
                        "",
                        "",
                        "",
                      ],
                      speaker_information: offer.speaker_information || "",
                      event_location_and_timing:
                        offer.event_location_and_timing || "",
                    };
                    const buyerPersonas = isFreeform
                      ? campaignOfferData.isFreeform
                        ? offer.buyer_personas
                        : values.offer?.[index]?.buyer_personas
                      : offer.buyer_personas;
                    return {
                      ...baseOffer,
                      buyer_personas: buyerPersonas,
                    } as FormCampaignOffer;
                  },
                );

                // Update form values
                setFieldValue("offer", transformedOffer);
                setFieldValue(
                  "isSameOfferForAllEmails",
                  campaignOfferData.isSameOfferForAllEmails ?? true,
                );

                return; // Success, exit function
              }
            } catch (_parseError) {
              // Continue to next item if this one fails
              continue;
            }
          }
        }

        // If we get here, no JSON data was found
        if (!foundJsonData) {
          setError("No campaign data found in clipboard.");
        }
      } catch (clipboardError) {
        // Handle clipboard permission or access errors
        if (clipboardError instanceof Error) {
          if (
            clipboardError.message.includes("permission") ||
            clipboardError.message.includes("denied")
          ) {
            setError(
              "Cannot access clipboard. Please allow clipboard permissions and try again.",
            );
          } else {
            setError(
              "Failed to read from clipboard. Please try copying the campaign data again.",
            );
          }
        } else {
          setError(
            "Failed to read from clipboard. Please try copying the campaign data again.",
          );
        }
      }
    } catch (error) {
      setError(
        "An unexpected error occurred while pasting campaign data. Please try again.",
      );
      log.error("Failed to paste campaign data:", { error });
    }
  };

  // Function to copy campaign offer data - combines clipboard copy
  const copyCampaignOfferData = async () => {
    // Clear any previous error messages
    setError(""); // Also clear paste errors when copying

    // Then copy formatted text to clipboard
    // Create both plain text and HTML versions
    let plainText = "CAMPAIGN OFFER DATA\n\n";
    let htmlContent = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h1 style="font-size: 24px; font-weight: bold; margin-bottom: 20px;">CAMPAIGN OFFER DATA</h1>
    `;

    // Campaign Information
    plainText += "CAMPAIGN INFORMATION:\n";
    plainText += `Reason for Campaign: ${currentOffer?.details || "Not specified"}\n\n`;

    htmlContent += `
      <h2 style="font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">CAMPAIGN INFORMATION</h2>
      <p><strong>Reason for Campaign:</strong> ${currentOffer?.details || "Not specified"}</p>
    `;

    // Buyer Personas
    if (!isFreeform && currentOffer?.buyer_personas) {
      plainText += "BUYER PERSONAS:\n";
      htmlContent += `<h2 style="font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">BUYER PERSONAS</h2>`;

      currentOffer.buyer_personas.forEach((persona, index) => {
        if (!isPersonaEmpty(persona)) {
          plainText += `\nPersona ${index + 1}: ${persona.persona_name || "Unnamed"}\n`;
          htmlContent += `<h3 style="font-size: 16px; font-weight: bold; margin-top: 15px; margin-bottom: 8px;">Persona ${index + 1}: ${persona.persona_name || "Unnamed"}</h3>`;

          // Job Titles
          const jobTitles =
            persona.job_titles?.filter((title) => title.trim()) || [];
          if (jobTitles.length > 0) {
            plainText += `Job Titles: ${jobTitles.join(", ")}\n`;
            htmlContent += `<p><strong>Job Titles:</strong> <em>${jobTitles.join(", ")}</em></p>`;
          }

          // Message Sequences
          persona.challenges?.forEach((challenge, msgIndex) => {
            if (
              challenge?.trim() ||
              persona.solutions?.[msgIndex]?.trim() ||
              persona.tantalizing_offers?.[msgIndex]?.trim()
            ) {
              plainText += `\nMessage ${msgIndex + 1} Flow:\n`;
              plainText += `  Challenge: ${challenge || "Not specified"}\n`;
              plainText += `  Solution: ${persona.solutions?.[msgIndex] || "Not specified"}\n`;

              // Add social proof for this message (if available)
              const socialProof = currentOffer.social_proof_points?.[msgIndex];
              if (socialProof?.trim()) {
                plainText += `  Social Proof: ${socialProof}\n`;
              }

              plainText += `  Offer: ${persona.tantalizing_offers?.[msgIndex] || "Not specified"}\n`;

              htmlContent += `
                  <div style="margin: 15px 0; padding: 12px; background-color: #f8fafc; border-left: 4px solid #333; border-radius: 4px;">
                  <h4 style="font-weight: bold; margin: 0 0 8px 0;">Message ${msgIndex + 1} Flow</h4>
                  <p style="margin: 5px 0;"><strong>Challenge:</strong> ${challenge || "Not specified"}</p>
                  <p style="margin: 5px 0;"><strong>Solution:</strong> ${persona.solutions?.[msgIndex] || "Not specified"}</p>
                  <p style="margin: 5px 0;"><strong>Social Proof:</strong> ${currentOffer.social_proof_points?.[msgIndex]}</p>
                  <p style="margin: 5px 0;"><strong>Offer:</strong> ${persona.tantalizing_offers?.[msgIndex] || "Not specified"}</p>
                </div>
              `;
            }
          });
        }
      });
    }

    // Call-to-Action
    if (currentOffer?.cta_text || currentOffer?.cta_url) {
      plainText += "\nCALL-TO-ACTION:\n";
      htmlContent += `<h2 style="font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">CALL-TO-ACTION</h2>`;

      if (currentOffer.cta_text) {
        plainText += `CTA Text: ${currentOffer.cta_text}\n`;
        htmlContent += `<p><strong>CTA Text:</strong> <span style="background-color: #f5f5f5; padding: 2px 6px; border-radius: 4px;">${currentOffer.cta_text}</span></p>`;
      }
      if (currentOffer.cta_url) {
        plainText += `CTA URL: ${currentOffer.cta_url}\n`;
        htmlContent += `<p><strong>CTA URL:</strong> <a href="${currentOffer.cta_url}" style="text-decoration: underline;">${currentOffer.cta_url}</a></p>`;
      }
    }

    // Media Elements
    if (currentOffer?.embed_image_url || currentOffer?.attach_file_url) {
      plainText += "\nMEDIA ELEMENTS:\n";
      htmlContent += `<h2 style="font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">MEDIA ELEMENTS</h2>`;

      if (currentOffer.embed_image_url) {
        plainText += `Image URL: ${currentOffer.embed_image_url}\n`;
        htmlContent += `<p><strong>Image URL:</strong> <a href="${currentOffer.embed_image_url}" style="text-decoration: underline;">${currentOffer.embed_image_url}</a></p>`;
      }
      if (currentOffer.attach_file_url) {
        plainText += `Attachment URL: ${currentOffer.attach_file_url}\n`;
        htmlContent += `<p><strong>Attachment URL:</strong> <a href="${currentOffer.attach_file_url}" style="text-decoration: underline;">${currentOffer.attach_file_url}</a></p>`;
      }
    }

    // If using different offers for each email, show all
    if (!values.isSameOfferForAllEmails) {
      plainText += "\nALL EMAIL OFFERS:\n";
      htmlContent += `<h2 style="font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">ALL EMAIL OFFERS</h2>`;

      values.offer.forEach((offer, index) => {
        if (offer?.details?.trim()) {
          plainText += `\n${SEQUENCE[index]}:\n`;
          plainText += `Details: ${offer.details}\n`;

          htmlContent += `
            <div style="margin: 15px 0; padding: 12px; background-color: #f1f5f9; border-radius: 6px; border: 1px solid #e2e8f0;">
              <h3 style="font-weight: bold; margin: 0 0 8px 0;">${SEQUENCE[index]}</h3>
              <p><strong>Details:</strong> ${offer.details}</p>
          `;

          if (offer.cta_text || offer.cta_url) {
            plainText += `CTA: ${offer.cta_text || "No text"} - ${offer.cta_url || "No URL"}\n`;
            htmlContent += `<p><strong>CTA:</strong> ${offer.cta_text || "No text"} - ${offer.cta_url || "No URL"}</p>`;
          }

          htmlContent += `</div>`;
        }
      });
    }

    // Create JSON data for embedding in HTML
    const campaignOfferData = {
      offer: values.offer,
      isSameOfferForAllEmails: values.isSameOfferForAllEmails,
      timestamp: new Date().toISOString(),
      campaignType: campaignType,
      version: "1.0",
    };
    const jsonData = JSON.stringify(campaignOfferData);

    try {
      // Embed JSON data in HTML as a data attribute on a hidden div (Unicode-safe encoding)
      htmlContent += `<div id="campaign-json-data" data-json="${btoa(encodeURIComponent(jsonData))}" style="display:none;"></div></div>`;

      // Try to write plain text and HTML to clipboard (JSON embedded in HTML)
      const clipboardItem = new ClipboardItem({
        "text/plain": new Blob([plainText], { type: "text/plain" }),
        "text/html": new Blob([htmlContent], { type: "text/html" }),
      });

      await navigator.clipboard.write([clipboardItem]);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (_error) {
      // Final fallback to plain text only
      try {
        await navigator.clipboard.writeText(plainText);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (_finalFallbackError) {
        setError(
          "Failed to copy campaign data to clipboard. Please try again or check clipboard permissions.",
        );
      }
    }
  };

  const currentOfferIndex = values.isSameOfferForAllEmails
    ? 0
    : values.currentOfferIndex;

  const currentOffer = values.offer[currentOfferIndex];

  // Helper function to check if a persona is empty (deleted)
  const isPersonaEmpty = (
    persona: BuyerPersona | null | undefined,
  ): boolean => {
    if (!persona) {
      return true;
    }
    const hasJobTitles =
      persona.job_titles?.some((title: string) => title.trim() !== "") || false;
    const hasPersonaName = persona.persona_name?.trim() !== "" || false;
    const hasChallenges =
      persona.challenges?.some(
        (challenge: string) => challenge.trim() !== "",
      ) || false;
    const hasSolutions =
      persona.solutions?.some((solution: string) => solution.trim() !== "") ||
      false;
    const hasOffers =
      persona.tantalizing_offers?.some(
        (offer: string) => offer.trim() !== "",
      ) || false;

    const isEmpty = !(
      hasJobTitles ||
      hasPersonaName ||
      hasChallenges ||
      hasSolutions ||
      hasOffers
    );

    return isEmpty;
  };

  // Helper function to add a persona at a specific index
  const addPersonaAtIndex = (index: number) => {
    // Create new persona object - add a placeholder to ensure it's not detected as empty
    const newPersona: BuyerPersona = {
      job_titles: [""],
      persona_name: "New Persona", // Add a default name so it's not empty
      challenges: ["", "", ""] as [string, string, string],
      solutions: ["", "", ""] as [string, string, string],
      tantalizing_offers: ["", "", ""] as [string, string, string],
    };

    // Update the entire buyer_personas array to ensure Formik detects the change
    const updatedPersonas = [
      ...(values.offer[currentOfferIndex]?.buyer_personas || []),
    ];
    updatedPersonas[index] = newPersona;

    setFieldValue(`offer.${currentOfferIndex}.buyer_personas`, updatedPersonas);

    // Also set the specific persona field to ensure it's updated
    setFieldValue(
      `offer.${currentOfferIndex}.buyer_personas[${index}]`,
      newPersona,
    );

    // Expand the newly added persona
    setExpandedPersonas((prev) => new Set([...prev, index]));

    // Force re-render
    setRenderKey((prev) => prev + 1);
  };

  // Track if buyer personas have been initialized to prevent infinite loops
  const buyerPersonasInitializedRef = useRef(false);
  const SEQUENCE = campaignType.toLowerCase().includes("linkedin")
    ? LINKEDIN_SEQUENCE
    : EMAIL_SEQUENCE;

  // Initialize buyer personas if they don't exist or only have 1 (only for non-freeform campaigns)
  useEffect(() => {
    if (
      !isFreeform &&
      !buyerPersonasInitializedRef.current &&
      (!currentOffer?.buyer_personas || currentOffer.buyer_personas.length < 3)
    ) {
      buyerPersonasInitializedRef.current = true;
      setFieldValue(`offer.${currentOfferIndex}.buyer_personas`, [
        {
          job_titles: [""],
          persona_name: "",
          challenges: ["", "", ""],
          solutions: ["", "", ""],
          tantalizing_offers: ["", "", ""],
        },
        {
          job_titles: [""],
          persona_name: "",
          challenges: ["", "", ""],
          solutions: ["", "", ""],
          tantalizing_offers: ["", "", ""],
        },
        {
          job_titles: [""],
          persona_name: "",
          challenges: ["", "", ""],
          solutions: ["", "", ""],
          tantalizing_offers: ["", "", ""],
        },
      ]);
    }
  }, [
    currentOfferIndex,
    currentOffer?.buyer_personas,
    isFreeform,
    setFieldValue,
  ]);

  const onClickCopyOfferFromFirstOffer = (index: number) => {
    setFieldValue(`offer.${index}`, {
      ...values.offer[0],
    });
  };

  // Initialize social proofs if they don't exist
  useEffect(() => {
    if (!values.offer[currentOfferIndex].social_proof_points) {
      setFieldValue(`offer.${currentOfferIndex}.social_proof_points`, [
        "",
        "",
        "",
      ]);
    }
  }, [currentOfferIndex, setFieldValue, values.offer]);

  // Initialize tantalizing offers if they don't exist (only for non-freeform campaigns)
  useEffect(() => {
    if (
      !isFreeform &&
      currentOffer?.buyer_personas?.[0]?.tantalizing_offers &&
      currentOffer.buyer_personas[0].tantalizing_offers.length === 0
    ) {
      currentOffer.buyer_personas.forEach((_persona, personaIndex) => {
        setFieldValue(
          `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.tantalizing_offers`,
          ["", "", ""],
        );
      });
    }
  }, [
    currentOfferIndex,
    isFreeform,
    setFieldValue,
    currentOffer?.buyer_personas,
  ]);

  // Toggle section expand/collapse
  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? "" : section);
  };

  // Toggle persona expand/collapse
  const togglePersona = (personaIndex: number) => {
    const newExpandedPersonas = new Set(expandedPersonas);
    if (newExpandedPersonas.has(personaIndex)) {
      newExpandedPersonas.delete(personaIndex);
    } else {
      newExpandedPersonas.add(personaIndex);
    }
    setExpandedPersonas(newExpandedPersonas);
  };

  // Section header component
  const SectionHeader = ({
    id,
    title,
    description,
    icon,
  }: {
    id: string;
    title: string;
    description: string;
    icon: React.ReactNode;
  }) => (
    <div
      className="cursor-pointer border-b border-zinc-800/60 bg-gradient-to-r from-[#141419] to-[#0a0a0e] p-5"
      onClick={() => toggleSection(id)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-700 p-2.5 shadow-inner shadow-black/20">
            {icon}
          </div>
          <div>
            <h2 className="text-lg font-medium tracking-tight text-white">
              {title}
            </h2>
            <p className="mt-0.5 text-sm text-zinc-400">{description}</p>
          </div>
        </div>
        {expandedSection === id ? (
          <ChevronUp className="h-5 w-5 text-zinc-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-zinc-400" />
        )}
      </div>
    </div>
  );

  // Persona header component
  const PersonaHeader = ({
    personaIndex,
    title,
  }: {
    personaIndex: number;
    title: string;
  }) => (
    <div
      className="flex cursor-pointer items-center justify-between rounded-t-xl border-b border-zinc-800/60 bg-gradient-to-r from-[#141419] to-[#0a0a0e] p-4"
      onClick={() => togglePersona(personaIndex)}>
      <h3 className="text-md flex items-center font-medium text-white">
        <Target className="mr-2 h-4 w-4 text-emerald-500" />
        Persona {personaIndex + 1} {title ? `- ${title}` : ""}
      </h3>
      <div className="flex items-center">
        {personaIndex > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setPersonaToDelete(personaIndex);
            }}
            className="mr-2 text-xs text-red-400 hover:bg-red-900/20 hover:text-red-300"
            disabled={isViewOnly}>
            <Trash className="mr-1 h-3.5 w-3.5" />
            Remove
          </Button>
        )}
        {expandedPersonas.has(personaIndex) ? (
          <ChevronUp className="h-4 w-4 text-zinc-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        )}
      </div>
    </div>
  );
  return (
    <FormikProvider value={formik}>
      <Form id="campaign-offer-form">
        <div className="mx-auto flex max-w-4xl flex-col rounded-xl border border-gray-600 px-14 py-7">
          {/* Campaign Copy/Paste Buttons */}
          <div>
            <div className="mb-6 flex justify-end gap-3">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={copyCampaignOfferData}
                      className="border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300"
                      disabled={isViewOnly}>
                      {copySuccess ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Campaign
                        </>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Copy all campaign offer data to clipboard.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Paste from Other Campaign Button */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPasteConfirmation(true)}
                      className="border-purple-500/50 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:text-purple-300"
                      disabled={isViewOnly}>
                      <Upload className="h-4 w-4" />
                      Paste Campaign
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div>
                      <p>
                        Paste campaign offer data from another campaign that you
                        previously copied. This will replace all current data.
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            {/* Error Message Display */}
            {error && (
              <div className="mb-2 ml-auto mt-2 max-w-fit rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                {error && <p className="text-sm text-red-400">{error}</p>}
              </div>
            )}
          </div>

          {/* Toggle temporarily hidden and using default "Same offer for all emails" */}
          {/* <div className="mb-6 flex justify-end">
            <div className="flex items-center rounded-full bg-[#12121a]/90 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setFieldValue("isSameOfferForAllEmails", true)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  values.isSameOfferForAllEmails
                    ? "bg-[#1e1e24] text-white"
                    : "text-zinc-400"
                }`}>
                {campaignType.toLowerCase().includes("linkedin")
                  ? "Same offer for all messages"
                  : "Same offer for all emails"}
              </button>
              <button
                type="button"
                onClick={() => setFieldValue("isSameOfferForAllEmails", false)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  !values.isSameOfferForAllEmails
                    ? "bg-[#1e1e24] text-white"
                    : "text-zinc-400"
                }`}>
                <Mail className="mr-1.5 inline h-4 w-4 text-emerald-500" />
                {campaignType.toLowerCase().includes("linkedin")
                  ? "Unique per message"
                  : "Unique per emails"}
              </button>
            </div>
          </div> */}

          <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-[#0c0c0f]/90 shadow-2xl shadow-black/40 backdrop-blur-sm">
            {!values.isSameOfferForAllEmails && (
              <div className="mt-4 flex overflow-x-auto border-b border-zinc-800/60 bg-gradient-to-r from-[#12121a]/90 to-[#0e0e14]/90 p-1.5 backdrop-blur-md">
                <div className="flex flex-1 items-center">
                  {SEQUENCE.map((email, index) => (
                    <Button
                      variant="outline"
                      type="button"
                      key={email}
                      onClick={() => setFieldValue("currentOfferIndex", index)}
                      className={`mx-1.5 whitespace-nowrap rounded-lg px-4 py-2.5 transition-all duration-200 ${
                        values.currentOfferIndex === index
                          ? "border border-zinc-700/60 bg-gradient-to-br from-zinc-800/90 to-zinc-700/80 text-white shadow-lg shadow-black/20"
                          : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                      }`}>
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

                {values.currentOfferIndex > 0 && !isViewOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onClickCopyOfferFromFirstOffer(values.currentOfferIndex)
                    }
                    className="ml-auto mr-2 border-zinc-700/60 bg-zinc-800/80 text-xs text-zinc-300 backdrop-blur-sm hover:bg-zinc-700/80 hover:text-white"
                    disabled={isViewOnly}>
                    <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy from Initial
                  </Button>
                )}
              </div>
            )}

            <FieldArray name="offer">
              {() => (
                <div className="space-y-4 p-6">
                  <div className="space-y-4">
                    {/* Campaign Information Section */}
                    <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-gradient-to-br from-[#12121a]/90 to-[#0a0a0e]/80 shadow-xl shadow-black/30 backdrop-blur-sm">
                      <SectionHeader
                        id="campaign-info"
                        title="Campaign Information"
                        description="Add details about your campaign offer"
                        icon={
                          <MessageSquare className="h-5 w-5 text-emerald-500" />
                        }
                      />

                      {expandedSection === "campaign-info" && (
                        <div className="space-y-6 p-5">
                          <Textarea
                            name={`offer.${currentOfferIndex}.details`}
                            label="Reason for running the Campaign"
                            className="min-h-[120px] resize-none border-zinc-700/60 bg-[#0a0a0e]/80 text-white focus:border-emerald-400/60 focus:ring-emerald-400/30"
                            placeholder="Describe your campaign and why leads should care about your product or service..."
                            disabled={isViewOnly}
                          />
                        </div>
                      )}
                    </div>

                    {/* Buyer Personas Section - Hidden for freeform campaigns */}
                    {!isFreeform && (
                      <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-gradient-to-br from-[#12121a]/90 to-[#0a0a0e]/80 shadow-xl shadow-black/30 backdrop-blur-sm">
                        <SectionHeader
                          id="buyer-personas"
                          title="Buyer Personas"
                          description="Define who would buy your product and their challenges"
                          icon={<Users className="h-5 w-5 text-emerald-500" />}
                        />

                        {expandedSection === "buyer-personas" && (
                          <div className="space-y-6 p-5">
                            <FieldArray
                              name={`offer.${currentOfferIndex}.buyer_personas`}>
                              {() => (
                                <div className="space-y-4" key={renderKey}>
                                  {/* Render personas dynamically - show active ones or add buttons for empty ones */}
                                  {currentOffer?.buyer_personas?.map(
                                    (persona, personaIndex) => {
                                      const isEmpty = isPersonaEmpty(persona);

                                      if (isEmpty) {
                                        // Show "Add Persona X" button for empty personas
                                        return (
                                          <div
                                            key={`add-persona-${personaIndex}`}
                                            className="rounded-xl border border-dashed border-zinc-700/60 bg-[#0a0a0e]/30 p-6 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                              <div className="rounded-full bg-zinc-800/50 p-3">
                                                <Users className="h-6 w-6 text-zinc-400" />
                                              </div>
                                              <div>
                                                <h3 className="text-sm font-medium text-zinc-300">
                                                  Persona {personaIndex + 1}{" "}
                                                  (Optional)
                                                </h3>
                                                <p className="mt-1 text-xs text-zinc-500">
                                                  Add another buyer persona to
                                                  target different audiences
                                                </p>
                                              </div>
                                              {!isViewOnly && (
                                                <Button
                                                  type="button"
                                                  variant="outline"
                                                  size="sm"
                                                  onClick={() =>
                                                    addPersonaAtIndex(
                                                      personaIndex,
                                                    )
                                                  }
                                                  className="border-zinc-700 bg-zinc-800/50 text-zinc-300 hover:bg-zinc-700 hover:text-white">
                                                  <Plus className="mr-2 h-4 w-4" />
                                                  Add Persona {personaIndex + 1}
                                                </Button>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      }

                                      // Show active persona section
                                      return (
                                        <div
                                          key={personaIndex}
                                          className="overflow-hidden rounded-xl border border-zinc-800/60 bg-[#0a0a0e]/50">
                                          <PersonaHeader
                                            personaIndex={personaIndex}
                                            title={persona.persona_name}
                                          />
                                          {expandedPersonas.has(
                                            personaIndex,
                                          ) && (
                                            <div className="space-y-6 rounded-b-lg bg-[#0a0a0e]/90 p-4">
                                              <div className="space-y-2">
                                                <label className="mb-2 block text-sm font-medium text-zinc-300">
                                                  Job Titles
                                                </label>
                                                <div
                                                  className={`flex min-h-[40px] w-full flex-wrap items-center gap-1.5 rounded-lg border border-zinc-700/60 bg-[#0a0a0e]/80 p-1.5 focus-within:border-emerald-400/60 focus-within:ring-2 focus-within:ring-emerald-400/30 ${isViewOnly ? "opacity-70" : ""}`}>
                                                  {(
                                                    values.offer[
                                                      currentOfferIndex
                                                    ]?.buyer_personas?.[
                                                      personaIndex
                                                    ]?.job_titles?.filter(
                                                      (title) => title !== "",
                                                    ) || []
                                                  ).map((title, titleIndex) => (
                                                    <Badge
                                                      key={titleIndex}
                                                      variant="secondary"
                                                      className="flex items-center gap-1 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700">
                                                      {title}
                                                      {!isViewOnly && (
                                                        <X
                                                          className="ml-1 h-3 w-3 cursor-pointer text-zinc-400 hover:text-zinc-200"
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            // Remove this job title
                                                            const updatedTitles =
                                                              values.offer[
                                                                currentOfferIndex
                                                              ]?.buyer_personas?.[
                                                                personaIndex
                                                              ]?.job_titles?.filter(
                                                                (_, idx) =>
                                                                  idx !==
                                                                  titleIndex,
                                                              ) || [];

                                                            setFieldValue(
                                                              `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.job_titles`,
                                                              updatedTitles,
                                                            );
                                                          }}
                                                        />
                                                      )}
                                                    </Badge>
                                                  ))}

                                                  {/* The actual input field */}
                                                  <input
                                                    className="min-w-[120px] flex-1 border-none bg-transparent text-white outline-none focus:outline-none focus:ring-0"
                                                    placeholder={
                                                      values.offer[
                                                        currentOfferIndex
                                                      ]?.buyer_personas?.[
                                                        personaIndex
                                                      ]?.job_titles?.filter(
                                                        (t) => t !== "",
                                                      )?.length === 0
                                                        ? "Enter job title and press comma or Enter..."
                                                        : "Add more titles..."
                                                    }
                                                    value={
                                                      inputValues[
                                                        `${currentOfferIndex}-${personaIndex}`
                                                      ] || ""
                                                    }
                                                    onPaste={(e) => {
                                                      const pastedText =
                                                        e.clipboardData.getData(
                                                          "text",
                                                        );
                                                      if (
                                                        pastedText.includes(",")
                                                      ) {
                                                        e.preventDefault(); // Prevent default paste behavior

                                                        // Split by comma and clean up
                                                        const splitTitles =
                                                          pastedText
                                                            .split(",")
                                                            .map((title) =>
                                                              title.trim(),
                                                            )
                                                            .filter(
                                                              (title) =>
                                                                title.length >
                                                                0,
                                                            );

                                                        // Get current titles array
                                                        const currentTitles = [
                                                          ...(values.offer[
                                                            currentOfferIndex
                                                          ]?.buyer_personas?.[
                                                            personaIndex
                                                          ]?.job_titles || []),
                                                        ];

                                                        // Add new titles (avoiding duplicates)
                                                        splitTitles.forEach(
                                                          (title) => {
                                                            if (
                                                              !currentTitles.includes(
                                                                title,
                                                              )
                                                            ) {
                                                              currentTitles.push(
                                                                title,
                                                              );
                                                            }
                                                          },
                                                        );

                                                        // Update form value
                                                        setFieldValue(
                                                          `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.job_titles`,
                                                          currentTitles,
                                                        );

                                                        // Clear the input
                                                        setInputValues(
                                                          (prev) => ({
                                                            ...prev,
                                                            [`${currentOfferIndex}-${personaIndex}`]:
                                                              "",
                                                          }),
                                                        );
                                                      }
                                                    }}
                                                    onChange={(e) => {
                                                      const value =
                                                        e.target.value;
                                                      setInputValues(
                                                        (prev) => ({
                                                          ...prev,
                                                          [`${currentOfferIndex}-${personaIndex}`]:
                                                            value,
                                                        }),
                                                      );

                                                      // If the value ends with a comma, process it as a completed title
                                                      if (value.endsWith(",")) {
                                                        const newTitle = value
                                                          .slice(0, -1)
                                                          .trim();

                                                        if (newTitle !== "") {
                                                          // Get current titles array
                                                          const currentTitles =
                                                            [
                                                              ...(values.offer[
                                                                currentOfferIndex
                                                              ]
                                                                ?.buyer_personas?.[
                                                                personaIndex
                                                              ]?.job_titles ||
                                                                []),
                                                            ];

                                                          // Add the new title if it's not empty
                                                          if (
                                                            newTitle.length >
                                                              0 &&
                                                            !currentTitles.includes(
                                                              newTitle,
                                                            )
                                                          ) {
                                                            currentTitles.push(
                                                              newTitle,
                                                            );
                                                          }

                                                          // Update form value
                                                          setFieldValue(
                                                            `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.job_titles`,
                                                            currentTitles,
                                                          );

                                                          // Clear the input
                                                          setInputValues(
                                                            (prev) => ({
                                                              ...prev,
                                                              [`${currentOfferIndex}-${personaIndex}`]:
                                                                "",
                                                            }),
                                                          );
                                                        }
                                                      }
                                                    }}
                                                    onKeyDown={(e) => {
                                                      // Handle Enter key to add a job title
                                                      if (e.key === "Enter") {
                                                        e.preventDefault();

                                                        const value =
                                                          e.currentTarget.value.trim();
                                                        if (value !== "") {
                                                          // Get current titles array
                                                          const currentTitles =
                                                            [
                                                              ...(values.offer[
                                                                currentOfferIndex
                                                              ]
                                                                ?.buyer_personas?.[
                                                                personaIndex
                                                              ]?.job_titles ||
                                                                []),
                                                            ];

                                                          // Add the new title if it's not a duplicate
                                                          if (
                                                            !currentTitles.includes(
                                                              value,
                                                            )
                                                          ) {
                                                            currentTitles.push(
                                                              value,
                                                            );
                                                          }

                                                          // Update form value
                                                          setFieldValue(
                                                            `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.job_titles`,
                                                            currentTitles,
                                                          );

                                                          // Clear the input
                                                          setInputValues(
                                                            (prev) => ({
                                                              ...prev,
                                                              [`${currentOfferIndex}-${personaIndex}`]:
                                                                "",
                                                            }),
                                                          );
                                                        }
                                                      }
                                                    }}
                                                    onBlur={() => {
                                                      // Process any title still in the input field
                                                      const value =
                                                        inputValues[
                                                          `${currentOfferIndex}-${personaIndex}`
                                                        ] || "";
                                                      const newTitle =
                                                        value.trim();

                                                      if (newTitle !== "") {
                                                        // Get current titles array
                                                        const currentTitles = [
                                                          ...(values.offer[
                                                            currentOfferIndex
                                                          ]?.buyer_personas?.[
                                                            personaIndex
                                                          ]?.job_titles || []),
                                                        ];

                                                        // Add the new title if it's not empty
                                                        if (
                                                          newTitle.length > 0 &&
                                                          !currentTitles.includes(
                                                            newTitle,
                                                          )
                                                        ) {
                                                          currentTitles.push(
                                                            newTitle,
                                                          );

                                                          // Update form value
                                                          setFieldValue(
                                                            `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.job_titles`,
                                                            currentTitles,
                                                          );
                                                        }

                                                        // Clear the input
                                                        setInputValues(
                                                          (prev) => ({
                                                            ...prev,
                                                            [`${currentOfferIndex}-${personaIndex}`]:
                                                              "",
                                                          }),
                                                        );
                                                      }
                                                    }}
                                                    disabled={isViewOnly}
                                                  />
                                                </div>
                                                <p className="text-xs text-zinc-500">
                                                  Press Enter or comma to add a
                                                  job title
                                                </p>
                                              </div>

                                              <Input
                                                name={`offer.${currentOfferIndex}.buyer_personas.${personaIndex}.persona_name`}
                                                label="Persona Name"
                                                className="border-zinc-700/60 bg-[#0a0a0e]/80 text-white"
                                                placeholder="Enter persona name..."
                                                value={
                                                  persona.persona_name || ""
                                                }
                                                onChange={(e) => {
                                                  setFieldValue(
                                                    `offer.${currentOfferIndex}.buyer_personas.${personaIndex}.persona_name`,
                                                    e.target.value,
                                                  );
                                                }}
                                                disabled={isViewOnly}
                                              />

                                              {!isFreeform && (
                                                <>
                                                  <div className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                      <h4 className="text-sm font-medium text-white">
                                                        Message Sequences
                                                      </h4>
                                                      <span className="text-xs text-zinc-500">
                                                        Challenge → Solution →
                                                        Social Proof → Offer
                                                      </span>
                                                    </div>
                                                    <p className="text-xs text-zinc-400">
                                                      Each row represents one
                                                      complete message following
                                                      the proven sales formula
                                                    </p>

                                                    {persona.challenges.map(
                                                      (
                                                        _challenge,
                                                        challengeIndex,
                                                      ) => (
                                                        <div
                                                          key={challengeIndex}
                                                          className="rounded-lg border border-zinc-700/40 bg-zinc-900/30 p-4">
                                                          <div className="mb-3 flex items-center gap-2">
                                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600/20 text-xs font-semibold text-blue-400">
                                                              {challengeIndex +
                                                                1}
                                                            </div>
                                                            <span className="text-sm font-medium text-zinc-300">
                                                              Message{" "}
                                                              {challengeIndex +
                                                                1}{" "}
                                                              Flow
                                                            </span>
                                                          </div>

                                                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                            {/* Challenge */}
                                                            <div className="space-y-2">
                                                              <label className="text-xs font-medium text-zinc-400">
                                                                🎯 Challenge
                                                              </label>
                                                              <p className="text-xs text-zinc-500">
                                                                What challenge
                                                                does this
                                                                persona face?
                                                              </p>
                                                              <Textarea
                                                                name={`offer.${currentOfferIndex}.buyer_personas.${personaIndex}.challenges.${challengeIndex}`}
                                                                className="min-h-[200px] resize-y border-zinc-700/60 bg-[#0a0a0e]/80 text-white"
                                                                placeholder="Describe the specific problem or pain point..."
                                                                disabled={
                                                                  isViewOnly
                                                                }
                                                              />
                                                            </div>

                                                            {/* Solution */}
                                                            <div className="space-y-2">
                                                              <label className="text-xs font-medium text-zinc-400">
                                                                💡 Solution
                                                              </label>
                                                              <p className="text-xs text-zinc-500">
                                                                How do you solve
                                                                it?
                                                              </p>
                                                              <Textarea
                                                                name={`offer.${currentOfferIndex}.buyer_personas.${personaIndex}.solutions.${challengeIndex}`}
                                                                className="min-h-[200px] resize-y border-zinc-700/60 bg-[#0a0a0e]/80 text-white"
                                                                placeholder="Explain how your product/service addresses this challenge..."
                                                                disabled={
                                                                  isViewOnly
                                                                }
                                                              />
                                                            </div>

                                                            {/* Social Proof */}
                                                            <div className="space-y-2">
                                                              <div className="flex items-center gap-1.5">
                                                                <label className="text-xs font-medium text-zinc-400">
                                                                  ⭐ Social
                                                                  Proof{" "}
                                                                  {challengeIndex +
                                                                    1}
                                                                </label>
                                                                <div className="group relative">
                                                                  <Info className="h-3 w-3 cursor-help text-zinc-500" />
                                                                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 transform whitespace-nowrap rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-200 opacity-0 transition-opacity group-hover:opacity-100">
                                                                    Shared
                                                                    across all
                                                                    personas
                                                                    <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 transform border-l-2 border-r-2 border-t-2 border-transparent border-t-zinc-800"></div>
                                                                  </div>
                                                                </div>
                                                              </div>
                                                              <p className="text-xs text-zinc-500">
                                                                How do you prove
                                                                you've solved
                                                                it?
                                                              </p>
                                                              <Textarea
                                                                name={`offer.${currentOfferIndex}.social_proof_points.${challengeIndex}`}
                                                                className="min-h-[200px] resize-y border-zinc-700/60 bg-[#0a0a0e]/80 text-white"
                                                                placeholder="Share testimonials, case studies, or metrics that prove success..."
                                                                disabled={
                                                                  isViewOnly
                                                                }
                                                              />
                                                            </div>

                                                            {/* Offer */}
                                                            <div className="space-y-2">
                                                              <label className="text-xs font-medium text-zinc-400">
                                                                🎁 Offer
                                                              </label>
                                                              <p className="text-xs text-zinc-500">
                                                                Why should they
                                                                respond back?
                                                              </p>
                                                              <Textarea
                                                                name={`offer.${currentOfferIndex}.buyer_personas.${personaIndex}.tantalizing_offers.${challengeIndex}`}
                                                                className="min-h-[200px] resize-y border-zinc-700/60 bg-[#0a0a0e]/80 text-white"
                                                                placeholder="Provide a compelling reason to take the next step..."
                                                                disabled={
                                                                  isViewOnly
                                                                }
                                                              />
                                                            </div>
                                                          </div>
                                                        </div>
                                                      ),
                                                    )}
                                                  </div>
                                                </>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    },
                                  )}
                                </div>
                              )}
                            </FieldArray>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Call-To-Action & Media Section */}
                    <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-gradient-to-br from-[#12121a]/90 to-[#0a0a0e]/80 shadow-xl shadow-black/30 backdrop-blur-sm">
                      <SectionHeader
                        id="cta-media"
                        title="Call-To-Action & Media"
                        description="Configure your CTA and add media elements"
                        icon={
                          <ExternalLink className="h-5 w-5 text-emerald-500" />
                        }
                      />

                      {expandedSection === "cta-media" && (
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

                              {values.isSameOfferForAllEmails ? (
                                <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                  <MultiSelectBadge
                                    name="offer"
                                    objectField="includeCtaInEmail"
                                    labels={SEQUENCE}
                                    label="Include CTA in these emails:"
                                    disabled={isViewOnly}
                                  />
                                  {/* Simple error message if CTA URL exists but no emails selected */}
                                  {currentOffer?.cta_url?.trim() &&
                                    !values.offer.some(
                                      (offer) => offer.includeCtaInEmail,
                                    ) && (
                                      <div className="mt-2 text-sm text-red-400">
                                        Please select at least one email to
                                        include the CTA since you have provided
                                        a CTA URL.
                                      </div>
                                    )}
                                </div>
                              ) : (
                                <div className="mt-5 border-t border-zinc-800/60 pt-4">
                                  <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                    <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                    <p className="text-xs text-zinc-400">
                                      You're using individual offers for each
                                      email. Please add CTA details for each
                                      email separately. If no CTA details are
                                      provided for an email, no CTA will be
                                      included when generating that email.
                                    </p>
                                  </div>
                                  {/* Simple error message for individual email CTA */}
                                  {currentOffer?.cta_url?.trim() &&
                                    !currentOffer.includeCtaInEmail && (
                                      <div className="mt-2 text-sm text-red-400">
                                        CTA URL provided but not included in
                                        this email. Either remove the URL or
                                        enable CTA inclusion.
                                      </div>
                                    )}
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

                          {!campaignType
                            ?.toLowerCase()
                            ?.includes("linkedin") && (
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
                                  accept="image/*"
                                  maxSizeKB={500}
                                  subLabel={
                                    values.isSameOfferForAllEmails ? (
                                      <div className="mt-5 space-y-4">
                                        <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                          <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                          <p className="text-xs text-zinc-400">
                                            Maximum file size: 500KB. Please
                                            ensure your image is optimized
                                            before uploading.
                                          </p>
                                        </div>
                                        <MultiSelectBadge
                                          name="offer"
                                          objectField="includeImageInEmail"
                                          labels={EMAIL_SEQUENCE}
                                          label="Include image in these emails:"
                                          disabled={
                                            isViewOnly ||
                                            !values.offer?.[currentOfferIndex]
                                              ?.embed_image_url
                                          }
                                        />
                                      </div>
                                    ) : (
                                      <div className="mt-5 space-y-4">
                                        <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                          <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                          <p className="text-xs text-zinc-400">
                                            Maximum file size: 500KB. Please
                                            ensure your PDF is optimized before
                                            uploading.
                                          </p>
                                        </div>
                                        <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                          <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                          <p className="text-xs text-zinc-400">
                                            You're using individual offers for
                                            each email. Please add images to
                                            each email separately. Only emails
                                            with images will include them when
                                            generated.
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
                                  accept="application/pdf"
                                  maxSizeKB={1024}
                                  subLabel={
                                    values.isSameOfferForAllEmails ? (
                                      <div className="mt-5 space-y-4">
                                        <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                          <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                          <p className="text-xs text-zinc-400">
                                            Maximum file size: 1MB. Please
                                            ensure your PDF is optimized before
                                            uploading.
                                          </p>
                                        </div>
                                        <MultiSelectBadge
                                          name="offer"
                                          objectField="includeAttachmentInEmail"
                                          labels={EMAIL_SEQUENCE}
                                          label="Include attachment in these emails:"
                                          disabled={
                                            isViewOnly ||
                                            !values.offer?.[currentOfferIndex]
                                              ?.attach_file_url
                                          }
                                        />
                                      </div>
                                    ) : (
                                      <div className="mt-5 space-y-4">
                                        <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                          <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                          <p className="text-xs text-zinc-400">
                                            Maximum file size: 1MB. Please
                                            ensure your PDF is optimized before
                                            uploading.
                                          </p>
                                        </div>
                                        <div className="flex items-start rounded-lg bg-zinc-800/40 p-3 backdrop-blur-sm">
                                          <Info className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500/70" />
                                          <p className="text-xs text-zinc-400">
                                            You're using individual offers for
                                            each email. Please add attachments
                                            to each email separately. Only
                                            emails with attachments will include
                                            them when generated.
                                          </p>
                                        </div>
                                      </div>
                                    )
                                  }
                                  disabled={isViewOnly}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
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
      <AlertDialog
        open={personaToDelete !== null}
        onOpenChange={() => setPersonaToDelete(null)}>
        <AlertDialogContent className="border border-zinc-800 bg-zinc-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Delete Persona
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              Are you sure you want to delete this persona? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setPersonaToDelete(null)}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setFieldValue(
                  `offer.${currentOfferIndex}.buyer_personas[${personaToDelete}]`,
                  {
                    job_titles: [""],
                    persona_name: "",
                    challenges: ["", "", ""],
                    solutions: ["", "", ""],
                    tantalizing_offers: ["", "", ""],
                  } as {
                    job_titles: string[];
                    persona_name: string;
                    challenges: [string, string, string];
                    solutions: [string, string, string];
                    tantalizing_offers: [string, string, string];
                  },
                );
              }}
              disabled={isdeletingPersonaFromCampaignOffer}
              className="border-red-500/50 bg-red-500/10 hover:bg-red-500 hover:text-white">
              {isdeletingPersonaFromCampaignOffer ? (
                <Loader position="relative" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Paste Confirmation Dialog */}
      <AlertDialog
        open={showPasteConfirmation}
        onOpenChange={setShowPasteConfirmation}>
        <AlertDialogContent className="border border-zinc-800 bg-zinc-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Paste Campaign Offer
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              This will replace all current campaign offer data with the copied
              data from another campaign. This action cannot be undone. Are you
              sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setShowPasteConfirmation(false)}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                pasteCampaignOfferData();
                setShowPasteConfirmation(false);
              }}
              className="border-purple-500/50 bg-purple-500/10 hover:bg-purple-500 hover:text-white">
              Paste Campaign Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FormikProvider>
  );
}
