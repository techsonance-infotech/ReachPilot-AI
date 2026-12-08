"use client";
import { NewCreateSelect } from "@/client/components/forms/components/NewCreateSelect";
import { Card } from "@/client/components/ui/card";
import { CampaignRow, CampaignRowLightweight } from "@reachpilot-ai/db";
import { User, Users } from "lucide-react";

export const CampaignTargeting = ({
  campaigns,
  ownerEmails,
  isViewOnly,
  currentCampaign,
}: {
  campaigns: Omit<CampaignRowLightweight, "metadata">[];
  ownerEmails: string[];
  isViewOnly?: boolean;
  currentCampaign: Omit<CampaignRow, "metadata">;
}) => {
  return (
    <Card className="grid grid-cols-2 items-start gap-6 shadow-none">
      <NewCreateSelect
        name="excludeLeadsFromCampaignIds"
        label="Exclude people from all other completed and running campaigns:"
        icon={<Users className="h-4 w-4 shrink-0 text-purple-500" />}
        subLabel="These people will be excluded when getting leads for this campaign"
        isMulti
        selectAllOption={{
          value: "<SELECT_ALL>",
          label: "All previous campaigns",
        }}
        options={campaigns
          ?.filter((camp) => camp.id !== currentCampaign.id)
          ?.map((campaign) => ({
            value: campaign.id,
            label: campaign.name,
          }))}
        className={isViewOnly ? "readonly-input" : ""}
      />

      <NewCreateSelect
        name="campaignOwners"
        icon={<User className="h-4 w-4 text-purple-500" />}
        label="Campaign owner(s)"
        subLabel="These people will be notified of any positive response"
        isMulti
        options={ownerEmails.map((emails) => ({
          value: `${emails}`,
          label: `${emails}`,
        }))}
        className={isViewOnly ? "readonly-input" : ""}
      />
    </Card>
  );
};
