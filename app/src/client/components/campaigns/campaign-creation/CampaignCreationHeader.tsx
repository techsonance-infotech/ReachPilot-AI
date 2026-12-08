import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import {
  TitleHeader,
  TitleHeaderProps,
} from "@/client/components/common/TitleHeader";
import { Badge } from "@/client/components/ui/badge";
import { cn } from "@/client/utils/cn";
import { campaignStatus, CampaignStatus } from "@reachpilot-ai/db";
import { Activity, CircleDot, Lock } from "lucide-react";

export type CampaignCreationHeaderProps = TitleHeaderProps;

export function CampaignCreationHeader({
  title,
  subtext,
}: CampaignCreationHeaderProps) {
  const context = useCampaignCreationContext({ strictCampaign: false });

  if (!context) {
    return <TitleHeader title={title} subtext={subtext} />;
  }

  const {
    data: { campaign },
    state: { isViewOnly },
  } = context;

  return (
    <TitleHeader
      title={title}
      subtext={subtext}
      nextToTitle={
        <>
          {isViewOnly && (
            <Badge
              variant="outline"
              className="gap-1.5 border-blue-500/20 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.15)] backdrop-blur-sm">
              <Lock className="h-3 w-3" />
              <span className="font-medium">View Only</span>
            </Badge>
          )}
          <CampaignStatusBadge status={campaign.status} />
        </>
      }
    />
  );
}

function getStatusColor(status: CampaignStatus) {
  switch (status) {
    case campaignStatus.Values.Running:
      return "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59, 130, 246,0.15)]";
    case campaignStatus.Values.Draft:
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.15)]";
    default:
      return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
  }
}

const getStatusIcon = (status: CampaignStatus) => {
  switch (status) {
    case campaignStatus.Values.Running:
      return <Activity className="h-3 w-3 animate-pulse" />;
    case campaignStatus.Values.Draft:
      return <CircleDot className="h-3 w-3" />;
    default:
      return null;
  }
};

type CampaignStatusBadgeProps = {
  status: CampaignStatus;
};

function CampaignStatusBadge({ status }: CampaignStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 text-[10px] font-medium uppercase tracking-wider backdrop-blur-sm",
        getStatusColor(status),
      )}>
      {getStatusIcon(status)}
      {status === campaignStatus.Values.Running ? "Campaign Running" : "Draft"}
    </Badge>
  );
}
