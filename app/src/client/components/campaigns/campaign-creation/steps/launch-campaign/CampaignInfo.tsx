import { Input } from "@/client/components/forms/components/Input";
import { CampaignRow, campaignType } from "@reachpilot-ai/db";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { InformationCircleIcon } from "@heroicons/react/24/outline";

export const CampaignInfo = ({
  isViewOnly,
  isExistingLeadsCampaign,
  campaign,
  isCsvImportCampaign,
}: {
  isViewOnly?: boolean;
  isExistingLeadsCampaign?: boolean;
  campaign?: CampaignRow;
  isCsvImportCampaign?: boolean;
}) => {
  const isTriggerCampign =
    campaign?.type === campaignType.Values["Trigger-Based"];
  const isABMCampaign = campaign?.type === campaignType.Values["ABM"];
  const hasAccountFit =
    campaign?.account_fit_analysis !== null &&
    campaign?.account_fit_analysis !== undefined;

  // Function to render lead quantity field
  const renderLeadQuantityField = () => {
    if (isCsvImportCampaign) {
      return (
        <div className="space-y-2">
          <label className="text-foreground text-sm font-medium">
            Lead quantity
          </label>
          <div
            className="bg-background text-foreground border-input h-auto cursor-not-allowed rounded-md px-3.5 py-2.5"
            style={{
              backgroundColor: "rgb(24, 24, 27)",
              color: "rgb(245, 245, 245)",
              borderColor: "rgba(255, 255, 255, 0.15)",
              borderWidth: "1px",
            }}>
            <span>{campaign?.lead_count || 0} imported leads</span>
          </div>
        </div>
      );
    }

    if (isTriggerCampign) {
      return null;
    }

    return (
      <Input
        name="leadCount"
        label="Lead quantity"
        type="number"
        min={0}
        step={1}
        pattern="[0-9]*"
        onKeyDown={(e) => {
          if (e.key === "." || e.key === ",") {
            e.preventDefault();
          }
        }}
        className="border-border h-auto !py-2.5 px-3.5"
        containerProps={{
          className: "space-y-2",
        }}
        readOnly={isViewOnly}
        disabled={isExistingLeadsCampaign}
      />
    );
  };

  if (hasAccountFit || isABMCampaign) {
    return (
      <div className="grid grid-cols-1 gap-6">
        <Input
          name="name"
          label="Campaign name"
          className="border-border h-auto !py-2.5 px-3.5"
          containerProps={{
            className: "space-y-2",
          }}
          readOnly={isViewOnly}
        />
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-baseline gap-1">
              <label className="text-foreground text-sm font-medium leading-none">
                Account quantity
              </label>
              {!isABMCampaign && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <InformationCircleIcon className="text-muted-foreground hover:text-foreground h-4 w-4 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-xs">
                        We'll search for leads within each company until we run
                        out of leads for that company, then move to the next
                        company. The campaign will end when we reach the total
                        lead count or run out of companies, whichever comes
                        first.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
            <Input
              name="accountQuantity"
              type="number"
              min={0}
              step={1}
              pattern="[0-9]*"
              onKeyDown={(e) => {
                if (e.key === "." || e.key === ",") {
                  e.preventDefault();
                }
              }}
              className="border-border h-auto !py-2.5 px-3.5"
              readOnly={isViewOnly || isABMCampaign}
              disabled={isABMCampaign}
            />
          </div>
          {renderLeadQuantityField()}

          {isABMCampaign && (
            <div className="text-muted-foreground col-span-2 -mt-2.5 text-sm">
              We first look into each account to find all the leads within it,
              and then move to the next account. We stop the campaign when we
              either reach the total lead limit or have searched all accounts,
              whichever comes first.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      <Input
        name="name"
        label="Campaign name"
        className="border-border h-auto !py-2.5 px-3.5"
        containerProps={{
          className: "space-y-2",
        }}
        readOnly={isViewOnly}
      />
      {renderLeadQuantityField()}
    </div>
  );
};
