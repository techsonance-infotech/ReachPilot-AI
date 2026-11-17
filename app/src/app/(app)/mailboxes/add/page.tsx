"use client";

import { GoogleIcon } from "@/client/components/icons/GoogleIcon";
import { Office365Icon } from "@/client/components/icons/Office365Icon";
import { AddMailboxStepsWizard } from "@/client/components/mailboxes/AddMailboxStepsWizard";
import { MailboxBackButton } from "@/client/components/mailboxes/MailboxBackButton";
import { Card } from "@/client/components/ui/card";
import { TopActionBar } from "@/client/components/wizards/mailbox/TopActionBar";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { ChevronRight, Mail } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

export default function MailboxSetupUI() {
  return (
    <>
      <TopActionBar />
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <AddMailboxStepsWizard />
        <Card
          className="mx-auto max-w-3xl rounded-2xl p-0"
          style={{
            boxShadow: "0 15px 35px rgba(0, 0, 0, 0.9)",
          }}>
          <div className="flex flex-col gap-5 px-32 py-10">
            <div className="mb-8 flex flex-col items-center justify-center gap-3 text-center">
              <div className="bg-background mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full shadow-xl">
                <Mail className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold">
                Connect a new email account
              </h1>
              <p className="text-muted-foreground">
                Select your email provider to get started with the connection
                process.
              </p>
            </div>

            <div className="mb-8 flex flex-col gap-5">
              <ProviderButton
                icon={<GoogleIcon className="size-8" />}
                provider="Google"
                name="Gmail / G-Suite"
                href="/mailboxes/add/gsuite"
              />

              <ProviderButton
                icon={<Office365Icon className="size-8" />}
                provider="Microsoft"
                href="/mailboxes/add/outlook"
                name="Office 365 / Outlook"
              />

              <ProviderButton
                icon={<EnvelopeIcon className="size-8" />}
                href="/mailboxes/add/smtp"
                provider="Any Provider"
                name="IMAP / SMTP"
              />
            </div>
          </div>
          <div className="border-border flex items-center justify-center gap-5 border-t p-5">
            <MailboxBackButton />
          </div>
        </Card>
      </main>
    </>
  );
}

type ProviderButtonProps = {
  icon: ReactNode;
  provider: string;
  name: string;
  href: string;
};

const ProviderButton = ({
  icon,
  provider,
  name,
  href,
}: ProviderButtonProps) => {
  return (
    <Link href={href}>
      <Card className="overflow-hidden border-0 transition-all duration-300 hover:translate-y-[-2px] hover:border-zinc-500/40 hover:shadow-2xl">
        <div
          className="flex items-center gap-5 rounded-xl p-4"
          style={{
            background:
              "linear-gradient(145deg, rgba(75, 75, 85, 0.8) 0%, rgba(45, 45, 55, 0.95) 100%)",
            boxShadow:
              "0 8px 32px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(12px)",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            transition: "all 0.3s ease",
          }}>
          <div
            className="flex items-center justify-center rounded-full p-2"
            style={{
              background:
                "linear-gradient(135deg, rgba(110, 110, 130, 0.9) 0%, rgba(70, 70, 80, 0.7) 100%)",
              boxShadow:
                "inset 0 2px 4px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 255, 255, 0.15)",
            }}>
            {icon}
          </div>

          <div className="flex flex-col items-start">
            <div className="text-xl font-extrabold text-white">{provider}</div>
            <div className="text-muted-foreground text-sm font-light">
              {name}
            </div>
          </div>
          <ChevronRight className="text-muted-foreground ml-auto" />
        </div>
      </Card>
    </Link>
  );
};
