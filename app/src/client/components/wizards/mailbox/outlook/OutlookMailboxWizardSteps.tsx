"use client";

import React from "react";
import { useControls } from "react-decision-tree-flow";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { mailboxWizardTree } from "../google/GsuiteMailboxWizard";
import { OutlookAuthMethodStep } from "./steps/AuthMethodStep";
import { outlookDomainSettings } from "@/common/utils/domainSettings";
import { mailboxProvider } from "@reachpilot-ai/db";
import { AppPasswordFormValues } from "@/client/components/forms/AppPasswordForm";
import { AppPasswordStep } from "@/client/components/wizards/mailbox/outlook/steps/AppPasswordStep";
import { useConnectMailbox } from "@/client/api/mutations/mailbox";
import { Card } from "@/client/components/ui/card";
import { AddMailboxStepsWizard } from "@/client/components/mailboxes/AddMailboxStepsWizard";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { AxiosError } from "axios";

export default function OutlookMailboxWizardSteps() {
  const router = useRouter();
  const [connectionError, setConnectionError] = useState("");

  const steps = {
    setupStep: 2,
    authMethodStep: 3,
    oAuthStep: 4,
    appPasswordStep: 4,
  };

  const { step } = useControls<typeof mailboxWizardTree>();

  const { mutateAsync: connectMailbox } = useConnectMailbox();
  const loginViaAppPassword = async (values: AppPasswordFormValues) => {
    setConnectionError("");
    try {
      await connectMailbox({
        email: values.email,
        provider: mailboxProvider.Values.outlook,
        smtpHost: outlookDomainSettings.smtp.host,
        smtpPort: outlookDomainSettings.smtp.port,
        smtpUsername: values.email,
        smtpPassword: values.appPassword,
        imapHost: outlookDomainSettings.imap.host,
        imapPort: outlookDomainSettings.imap.port,
        imapUsername: values.email,
        imapPassword: values.appPassword,
      });
      router.replace("/mailboxes");
    } catch (err) {
      if (err instanceof AxiosError) {
        setConnectionError(err.response?.data?.error || err.message || "Failed to connect mailbox");
      } else {
        setConnectionError("An unknown error occurred while connecting your mailbox");
      }
    }
  };
  const loginViaOAuth = async () => {
    await signIn("azure-ad", {
      redirect: true,
    });
  };

  return (
    <div className="flex w-full flex-col">
      <AddMailboxStepsWizard provider="outlook" currentStep={steps[step]} />

      <Card
        className="mx-auto w-full max-w-3xl rounded-2xl p-0"
        style={{
          boxShadow: "0 15px 35px rgba(0, 0, 0, 0.9)",
        }}>
        <OutlookAuthMethodStep onClickLoginOAuth={loginViaOAuth} />
        <AppPasswordStep 
          onClickLoginAppPassword={loginViaAppPassword}
          errorMessage={connectionError}
        />
      </Card>
    </div>
  );
}
