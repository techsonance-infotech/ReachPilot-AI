"use client";

import React from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { Button } from "@/client/components/ui/button";
import Link from "next/link";
import { AlertCircle, Plus, Linkedin, UserCircle2 } from "lucide-react";
import { ABTestingSellerPersonas } from "@/client/components/campaigns/campaign-creation/steps/shared/sender-personas/ABTestingSellerPersonas";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { SellerPersonaCard } from "@/client/components/common/campaign/SellerPersonaCard";
import { campaignType } from "@reachpilot-ai/db";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";

// LinkedIn-specific information component
function LinkedInPersonaInfo() {
  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-zinc-800 bg-gradient-to-r from-blue-900/30 to-blue-950/30">
      <div className="flex items-stretch">
        <div className="flex-1 p-5">
          <h3 className="mb-2 flex items-center text-lg font-medium">
            <Linkedin className="mr-2 h-5 w-5 text-blue-400" />
            LinkedIn Campaign Persona
          </h3>
          <p className="mb-3 text-sm text-zinc-400">
            LinkedIn campaigns require a single sender persona with an
            associated LinkedIn account. This persona will be used for all
            LinkedIn outreach in this campaign.
          </p>
          <p className="text-xs text-zinc-500">
            Select one persona from the LinkedIn-enabled personas below.
          </p>
        </div>
        <div className="flex w-[180px] flex-col items-center justify-center border-l border-zinc-800 bg-zinc-800/30 p-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/20">
            <UserCircle2 className="h-8 w-8 text-blue-400" />
          </div>
          <p className="mt-3 text-center text-xs text-zinc-500">
            One LinkedIn-enabled persona
          </p>
        </div>
      </div>
    </div>
  );
}

export function SenderPersonasStep() {
  const {
    data: { campaign, sellerPersonas, linkedInUsers },
    state: { isViewOnly },
    mutations: { updateCampaignSellerPersonas },
  } = useCampaignCreationContext();

  const isLinkedInCampaign = isLinkedInCampaignType(campaign.type);
  const isLinkedInOrSalesNavigatorCampaign =
    isLinkedInCampaign ||
    campaign.type === campaignType.Values["LinkedIn Sales Navigator"];

  const linkedInAccountStatusByEmail = React.useMemo(() => {
    const statusMap = new Map<string, string>();
    linkedInUsers.forEach((account) => {
      const identifier = (account.email || account.liEmail || "").toLowerCase();
      if (identifier) {
        statusMap.set(identifier, account.status || "");
      }
    });
    return statusMap;
  }, [linkedInUsers]);

  const isLinkedInAccountActive = React.useCallback(
    (email?: string | null) => {
      if (!email) {
        return false;
      }
      const normalizedEmail = email.toLowerCase();
      const status = linkedInAccountStatusByEmail.get(normalizedEmail);
      if (!status) {
        return true;
      }
      return status.toLowerCase() !== "re-login";
    },
    [linkedInAccountStatusByEmail],
  );

  const personaHasSupportedLinkedInAccount = React.useCallback(
    (persona: SellerPersonaRowWithMailboxes) => {
      const accounts = persona.linkedin_accounts || [];
      if (accounts.length === 0) {
        return false;
      }

      if (campaign.type === campaignType.Values["LinkedIn Sales Navigator"]) {
        return accounts.some(
          (account) =>
            account.linkedin_account_type === "sales_navigator" &&
            isLinkedInAccountActive(account.email),
        );
      }

      return accounts.some((account) => isLinkedInAccountActive(account.email));
    },
    [campaign.type, isLinkedInAccountActive],
  );

  // Filter personas based on campaign type
  const filteredSellerPersonas = React.useMemo(() => {
    if (!sellerPersonas) {
      return [];
    }

    if (
      campaign.type === campaignType.Values.LinkedIn ||
      campaign.type === campaignType.Values["LinkedIn Basic Search"] ||
      campaign.type === campaignType.Values["LinkedIn Post Engagement"] ||
      campaign.type === campaignType.Values["LinkedIn Sales Navigator"]
    ) {
      return sellerPersonas.filter(personaHasSupportedLinkedInAccount);
    }

    // For other campaigns, show all personas
    return sellerPersonas;
  }, [sellerPersonas, campaign.type, personaHasSupportedLinkedInAccount]);

  const inactiveSellerPersonas = filteredSellerPersonas.filter(
    (persona) => !campaign.seller_personas.some((p) => p.id === persona.id),
  );

  const onClickActivateSellerPersona = (sellerPersonaId: string) => {
    if (isLinkedInCampaign) {
      // For LinkedIn campaigns, replace the current selection with the new one
      return updateCampaignSellerPersonas([sellerPersonaId]);
    } else {
      // For other campaigns, add to existing selections
      return updateCampaignSellerPersonas([
        ...campaign.seller_personas.map((sellerPersona) => sellerPersona.id),
        sellerPersonaId,
      ]);
    }
  };

  const onClickDeactivateSellerPersona = (sellerPersonaId: string) => {
    return updateCampaignSellerPersonas(
      campaign.seller_personas
        .filter((sp) => sp.id !== sellerPersonaId)
        .map((sellerPersona) => sellerPersona.id),
    );
  };

  // Custom header content for LinkedIn campaigns
  const getHeaderContent = () => {
    if (isLinkedInCampaign) {
      return {
        title: "LinkedIn Sender Persona",
        subtext:
          "Select a sender persona with LinkedIn account for your LinkedIn campaign. Only one persona can be selected for LinkedIn campaigns.",
      };
    }
    return {
      title: "Sender Personas",
      subtext:
        "Create sender profiles for A/B testing. Our round-robin system assigns personas to leads and maintains that relationship throughout the campaign.",
    };
  };

  const headerContent = getHeaderContent();

  return (
    <div className="flex min-h-screen flex-col bg-[#050507] md:flex-row">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <div className="relative">
          <CampaignCreationHeader
            title={headerContent.title}
            subtext={headerContent.subtext}
          />
          <Link
            href="/settings/sender-persona/add-sender-persona"
            className="absolute right-8 top-1/2 -translate-y-1/2">
            <Button
              className="h-auto gap-0 border-0 bg-zinc-800 px-4 py-2.5 text-white hover:bg-zinc-700"
              icon={<Plus className="mr-1.5 h-4 w-4" />}>
              Add Persona
            </Button>
          </Link>
        </div>

        <div className="flex flex-col gap-6 px-8">
          {/* Show LinkedIn-specific info for LinkedIn campaigns, A/B testing for others */}
          {isLinkedInCampaign ? (
            <LinkedInPersonaInfo />
          ) : (
            <ABTestingSellerPersonas
              inactivePersonasCount={inactiveSellerPersonas.length}
            />
          )}

          {!isLinkedInCampaign && campaign.seller_personas.length === 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {isLinkedInCampaign
                  ? "No LinkedIn persona selected. Please select a persona with LinkedIn account to use in your campaign."
                  : "No active sender personas. Please activate at least one persona to use in your campaign."}
              </AlertDescription>
            </Alert>
          )}

          {/* Show warning if no LinkedIn personas available for LinkedIn campaigns */}
          {isLinkedInCampaign && filteredSellerPersonas.length === 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {campaign.type === campaignType.Values.LinkedIn ||
                  (campaign.type ===
                    campaignType.Values["LinkedIn Basic Search"] &&
                    "No personas with LinkedIn accounts found. Please create a persona with a LinkedIn account to run LinkedIn campaigns.")}
                {campaign.type ===
                  campaignType.Values["LinkedIn Sales Navigator"] &&
                  "No personas with a LinkedIn Sales Navigator account found. Please create a persona with a LinkedIn Sales Navigator account to run this campaign."}
                {campaign.type ===
                  campaignType.Values["LinkedIn Post Engagement"] &&
                  "No personas with LinkedIn accounts found. Please create a persona with a LinkedIn account to run LinkedIn Post Engagement campaigns."}
              </AlertDescription>
            </Alert>
          )}

          <p className="text-lg font-semibold">
            {isLinkedInCampaign
              ? "Available LinkedIn Personas"
              : "All Personas"}
          </p>

          <div className="grid w-full grid-cols-1 justify-items-center gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSellerPersonas.map((persona, index) => {
              let isSelectable = false;
              if (isLinkedInOrSalesNavigatorCampaign) {
                isSelectable = personaHasSupportedLinkedInAccount(persona);
              } else {
                isSelectable = persona.mailboxes.length > 0;
              }

              return (
                <SellerPersonaCard
                  key={persona.id}
                  sellerPersona={persona}
                  name="sellerPersonas"
                  index={index}
                  isView={isViewOnly}
                  isActive={campaign.seller_personas.some(
                    (p) => p.id === persona.id,
                  )}
                  onActivate={onClickActivateSellerPersona}
                  onDeactivate={onClickDeactivateSellerPersona}
                  isCampaignMode
                  isSelectable={isSelectable}
                  isLinkedInCampaign={isLinkedInCampaign}
                  disableDeactivation={
                    isLinkedInCampaign
                      ? false
                      : campaign.seller_personas.length === 1
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
