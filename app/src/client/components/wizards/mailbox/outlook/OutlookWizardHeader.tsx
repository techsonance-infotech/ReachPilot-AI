import { Office365Icon } from "@/client/components/icons/Office365Icon";
import { mailboxWizardTree } from "../google/GsuiteMailboxWizard";
import { useControls } from "react-decision-tree-flow";
import { cn } from "@/client/utils/cn";

export const OutlookWizardHeader = () => {
  const { step } = useControls<typeof mailboxWizardTree>();

  const title = {
    setupStep: "Connect Your Microsoft Account",
    authMethodStep: "Select a connection option",
    oAuthStep: "oAuth",
    appPasswordStep: "App Password",
  };

  return (
    <div className="flex items-start gap-6">
      <div className="rounded-full bg-white/10 p-3">
        <Office365Icon className="h-10 w-10" />
      </div>

      <div className="flex flex-col items-start">
        <div className="break-words text-2xl font-bold">
          {title["setupStep"]}
        </div>

        <div
          className={cn("text-muted-foreground mt-0.5 text-sm", {
            "text-base": step !== "setupStep",
          })}>
          {step === "setupStep" ? "Office 365 / Outlook" : title[step]}
        </div>
      </div>
    </div>
  );
};
