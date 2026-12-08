"use client";
import { use, useState } from "react";

import AddSmtpImapMailbox from "@/client/components/mailboxes/SmtpImapForm";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { useQuery } from "@tanstack/react-query";
import { BackButton } from "@/client/components/common/BackButton";
import {
  AppPasswordForm,
  AppPasswordFormValues,
} from "@/client/components/forms/AppPasswordForm";
import {
  gmailDomainSettings,
  outlookDomainSettings,
} from "@/common/utils/domainSettings";
import { Glow } from "@/client/components/common/glow/Glow";
import { useRouter } from "next/navigation";
import { useReconnectMailbox } from "@/client/api/mutations/mailbox";
import { mailboxProvider } from "@reachpilot-ai/db";
import { mailboxWizardTree } from "@/client/components/wizards/mailbox/AnyMailboxWizard";
import { TopActionBar } from "@/client/components/wizards/mailbox/TopActionBar";
import { Wizard } from "react-decision-tree-flow";
import { Spinner } from "@/client/components/ui/spinner";
import { Text } from "@/client/components/ui/text";
import { AxiosError } from "axios";

type Props = {
  params: Promise<{ mailboxId: string }>;
};

export default function EditSmtpImapProvider(props: Props) {
  const params = use(props.params);

  const { mailboxId } = params;

  const router = useRouter();
  const [connectionError, setConnectionError] = useState("");

  const {
    data: mailbox,
    isLoading,
    error,
  } = useQuery(mailboxApi.single(mailboxId));

  const { mutateAsync: updateMailbox } = useReconnectMailbox();

  async function onSubmit(values: AppPasswordFormValues) {
    const providerDomainSettings =
      mailbox!.provider === mailboxProvider.Values.gmail
        ? gmailDomainSettings
        : outlookDomainSettings;

    setConnectionError("");
    try {
      await updateMailbox({
        mailboxId: mailbox!.id,
        body: {
          email: values.email,
          provider: mailbox!.provider,
          smtpHost: providerDomainSettings.smtp.host,
          smtpPort: providerDomainSettings.smtp.port,
          smtpUsername: values.email,
          smtpPassword: values.appPassword,
          imapHost: providerDomainSettings.imap.host,
          imapPort: providerDomainSettings.imap.port,
          imapUsername: values.email,
          imapPassword: values.appPassword,
        },
      });

      router.push("/mailboxes");
    } catch (err) {
      if (err instanceof AxiosError) {
        setConnectionError(err.response?.data?.error || err.message || "Failed to reconnect mailbox");
      } else {
        setConnectionError("An unknown error occurred while reconnecting your mailbox");
      }
    }
  }

  if (error) {
    return <div>{error.message}</div>;
  }

  return (
    <div className="chakra-lg:max-w-xl mx-auto flex flex-col py-20">
      <BackButton className="mb-6 self-start" />

      <Text className="mb-10 block text-center text-[34px] font-bold">
        Reconnect mailbox {mailbox?.email}
      </Text>


      {isLoading && <Spinner size="xl" className="self-center" />}

      {mailbox && mailbox.provider === mailboxProvider.Values.custom && (
        <Wizard tree={mailboxWizardTree} first="imapStep">
          <TopActionBar provider="any" />
          <AddSmtpImapMailbox
            initialValues={{
              imap_host: mailbox.imap_host,
              imap_port: mailbox.imap_port,
              imap_username: mailbox.imap_username || "",
              imap_password: "",
              smtp_host: mailbox.smtp_host,
              smtp_port: mailbox.smtp_port,
              smtp_username: mailbox.smtp_username || "",
              smtp_password: "",
            }}
          />
        </Wizard>
      )}

      {mailbox &&
        (mailbox.provider === mailboxProvider.Values.gmail ||
          mailbox.provider === mailboxProvider.Values.outlook) && (
          <div className="container-with-shine-border">
            <Glow className="overflow-hidden p-8 before:top-0 before:h-full before:w-full before:bg-[radial-gradient(#0D6CF4,#000_70%)]">
              <AppPasswordForm
                onSubmit={onSubmit}
                initialValues={{
                  email: mailbox.email,
                  appPassword: "",
                }}
                submitButtonText="Reconnect"
                errorMessage={connectionError}
              />
            </Glow>
          </div>
        )}
    </div>
  );
}
