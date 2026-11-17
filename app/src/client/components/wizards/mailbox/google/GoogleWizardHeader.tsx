import { GoogleIcon } from "@/client/components/icons/GoogleIcon";
import { mailboxWizardTree } from "./GsuiteMailboxWizard";
import { useControls } from "react-decision-tree-flow";
import { cn } from "@/client/utils/cn";

export const GoogleWizardHeader = () => {
  const { step } = useControls<typeof mailboxWizardTree>();

  const title = {
    setupStep: "Connect Your Google Account",
    authMethodStep: "Select a connection option",
    oAuthStep: "OAuth",
    appPasswordStep: "App Password",
  };

  return (
    <div className="flex items-center gap-6">
      <div className="rounded-full bg-white/10 p-3">
        <GoogleIcon className="h-7 w-7" />
      </div>

      <div className="flex flex-col items-start">
        {/* {step !== "setupStep" && (
          <h6 className="mb-1 text-sm text-gray-400">{title["setupStep"]}</h6>
        )} */}
        <div className="break-words text-2xl font-bold">
          {title["setupStep"]}
        </div>

        <div
          className={cn("text-muted-foreground mt-0.5 text-sm", {
            "text-base": step !== "setupStep",
          })}>
          {step === "setupStep" ? "Gmail / G-Suite" : title[step]}
        </div>
      </div>
    </div>
  );
};
