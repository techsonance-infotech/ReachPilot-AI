"use client";

import React from "react";
import { useControls } from "react-decision-tree-flow";
import { useRouter } from "next/navigation";
import { AppPasswordStep } from "@/client/components/wizards/mailbox/google/steps/AppPasswordStep";
import { AuthMethodStep } from "@/client/components/wizards/mailbox/google/steps/AuthMethodStep";
import { OAuthStep } from "@/client/components/wizards/mailbox/google/steps/OAuthStep";
import { SetupStep } from "@/client/components/wizards/mailbox/google/steps/SetupStep";
import { signIn } from "next-auth/react";
import { gmailDomainSettings } from "@/common/utils/domainSettings";
import { mailboxWizardTree } from "./GsuiteMailboxWizard";
import { AppPasswordFormValues } from "@/client/components/forms/AppPasswordForm";
import { useConnectMailbox } from "@/client/api/mutations/mailbox";
import { AddMailboxStepsWizard } from "@/client/components/mailboxes/AddMailboxStepsWizard";
import { Card } from "@/client/components/ui/card";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { AxiosError } from "axios";

const steps = {
  setupStep: 2,
  authMethodStep: 3,
  oAuthStep: 4,
  appPasswordStep: 4,
};

export default function GsuiteMailboxWizardSteps() {
  const router = useRouter();
  const [connectionError, setConnectionError] = useState("");

  const { step } = useControls<typeof mailboxWizardTree>();

  const { mutateAsync: connectMailbox } = useConnectMailbox();
  const loginViaAppPassword = async (values: AppPasswordFormValues) => {
    setConnectionError("");
    try {
      await connectMailbox({
        email: values.email,
        provider: "gmail",
        smtpHost: gmailDomainSettings.smtp.host,
        smtpPort: gmailDomainSettings.smtp.port,
        smtpUsername: values.email,
        smtpPassword: values.appPassword,
        imapHost: gmailDomainSettings.imap.host,
        imapPort: gmailDomainSettings.imap.port,
        imapUsername: values.email,
        imapPassword: values.appPassword,
      });
      router.push("/mailboxes");
    } catch (err) {
      if (err instanceof AxiosError) {
        setConnectionError(err.response?.data?.error || err.message || "Failed to connect mailbox");
      } else {
        setConnectionError("An unknown error occurred while connecting your mailbox");
      }
    }
  };

  const loginViaOAuth = async () => {
    await signIn("google", {
      redirect: true,
    });
  };

  return (
    <div className="flex w-full flex-col">
      <AddMailboxStepsWizard
        provider="google"
        currentStep={steps[step as keyof typeof steps]}
      />

      <Card
        className="mx-auto w-full max-w-3xl rounded-2xl p-0"
        style={{
          boxShadow: "0 15px 35px rgba(0, 0, 0, 0.9)",
        }}>
        <SetupStep />
        <AuthMethodStep />
        <OAuthStep onClickLoginOAuth={loginViaOAuth} />
        <AppPasswordStep 
          onClickLoginAppPassword={loginViaAppPassword}
          errorMessage={connectionError}
        />
      </Card>
    </div>
  );
}
