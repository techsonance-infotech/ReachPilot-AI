import { cn } from "@/client/utils/cn";
import { HTMLAttributes } from "react";

interface CampaignFeaturesProps extends HTMLAttributes<HTMLDivElement> {
  features: string[];
}

export const CampaignFeatures = ({
  features,
  className,
  ...props
}: CampaignFeaturesProps) => {
  return (
    <div
      className={cn(
        "mx-auto flex w-fit items-center gap-5 border-zinc-800/50 px-6 pt-3 text-xs text-zinc-500",
        className,
      )}
      {...props}>
      {features.map((feature, index) => (
        <div className="flex items-center" key={`campaign-feature-${index}`}>
          <div className="mr-1.5 h-1.5 w-1.5 rounded-full bg-white/70"></div>
          <span>{feature}</span>
        </div>
      ))}
    </div>
  );
};
