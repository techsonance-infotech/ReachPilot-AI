import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { cn } from "@/client/utils/cn";
import { InfoIcon } from "lucide-react";
import { ComponentProps } from "react";

export const TriggerCampaignDummyDataAlert = ({
  className,
  ...props
}: ComponentProps<typeof Alert>) => {
  return (
    <Alert variant="warning" className={cn("mb-6", className)} {...props}>
      <InfoIcon className="h-4 w-4" />
      <AlertTitle>Preview Mode</AlertTitle>
      <AlertDescription>
        This is a trigger-based campaign. The leads and personas shown are dummy
        data for preview purposes only. Real contacts will be added through the
        API when the campaign is running.
      </AlertDescription>
    </Alert>
  );
};
