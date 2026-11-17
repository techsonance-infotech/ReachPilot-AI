import { MailboxBackButton } from "@/client/components/mailboxes/MailboxBackButton";
import { GoogleWizardHeader } from "@/client/components/wizards/mailbox/google/GoogleWizardHeader";
import { mailboxWizardTree } from "@/client/components/wizards/mailbox/google/GsuiteMailboxWizard";
import { useUser } from "@/client/hooks/useUser";
import { Step, useControls } from "react-decision-tree-flow";
import { AuthMethodCard } from "../../AuthMethodCard";

export const AuthMethodStep = () => {
  const user = useUser();

  const {
    destinations: { oAuthStep, appPasswordStep },
  } = useControls<typeof mailboxWizardTree>();

  const authMethods = [
    {
      title: "1. App Password",
      isRecommended: true,
      capabilities: [
        { title: "Available for personal accounts", isAvailable: true },
        { title: "Requires 2-factor authentication", isAvailable: true },
        { title: "Allows email warmup", isAvailable: true },
      ],
      isSelectionDisabled: !user.canEdit,
      onSelect: appPasswordStep,
    },
    {
      title: "2. OAuth",
      isRecommended: false,
      capabilities: [
        { title: "Need Google Admin access", isAvailable: true },
        { title: "Available for GSuite accounts", isAvailable: true },
        { title: "Email warmup not supported", isAvailable: false },
      ],
      isSelectionDisabled: !user.canEdit,
      onSelect: oAuthStep,
    },
  ];

  return (
    <Step name="authMethodStep">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-10">
        <GoogleWizardHeader />
        <div className="mt-4 grid w-full grid-cols-2 gap-6">
          {authMethods.map((authMethod) => (
            <AuthMethodCard key={authMethod.title} {...authMethod} />
          ))}
        </div>
      </div>

      <div className="border-border flex items-center justify-center border-t p-5">
        <MailboxBackButton provider="google" />
      </div>
    </Step>
  );
};
