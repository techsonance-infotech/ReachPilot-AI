import { MailboxBackButton } from "@/client/components/mailboxes/MailboxBackButton";
import { useUser } from "@/client/hooks/useUser";
import { useState } from "react";
import { Step, useControls } from "react-decision-tree-flow";
import { AuthMethodCard } from "../../AuthMethodCard";
import { mailboxWizardTree } from "../OutlookMailboxWizard";
import { OutlookWizardHeader } from "../OutlookWizardHeader";

type Props = {
  onClickLoginOAuth(): Promise<unknown>;
};

export const OutlookAuthMethodStep = ({
  onClickLoginOAuth: onClickoAuth,
}: Props) => {
  const {
    destinations: { appPasswordStep },
  } = useControls<typeof mailboxWizardTree>();
  const [isLoading, setIsLoading] = useState(false);
  const user = useUser();

  const authMethods = [
    {
      title: "1. App Password",
      isRecommended: true,
      capabilities: [
        { title: "Allows email warmup", isAvailable: true },
        { title: "Available for personal accounts", isAvailable: true },
        { title: "Requires 2-factor authentication", isAvailable: true },
      ],
      isSelectionDisabled: !user.canEdit,
      onSelect: appPasswordStep,
    },
    {
      title: "2. OAuth",
      isRecommended: false,
      capabilities: [
        { title: "Easier to setup", isAvailable: true },
        { title: "Available for enterprise accounts", isAvailable: true },
        { title: "Email warmup not supported", isAvailable: false },
      ],
      isSelecting: isLoading,
      isSelectionDisabled: !user.canEdit,
      onSelect: () => {
        setIsLoading(true);
        onClickoAuth();
      },
    },
  ];

  return (
    <Step name="authMethodStep">
      <div className="mx-auto flex flex-col gap-5 p-10">
        <OutlookWizardHeader />

        <div className="mt-4 grid w-full grid-cols-2 gap-6">
          {authMethods.map((authMethod) => (
            <AuthMethodCard key={authMethod.title} {...authMethod} />
          ))}
        </div>
      </div>

      <div className="border-border flex items-center justify-center border-t p-5">
        <MailboxBackButton provider="outlook" />
      </div>
    </Step>
  );
};
