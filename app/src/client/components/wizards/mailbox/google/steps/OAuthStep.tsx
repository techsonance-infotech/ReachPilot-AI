import { MailboxBackButton } from "@/client/components/mailboxes/MailboxBackButton";
import { useScreenshotModal } from "@/client/components/modals/screenshot/hooks/useScreenshotModal";
import { GoogleWizardHeader } from "@/client/components/wizards/mailbox/google/GoogleWizardHeader";
import { useUser } from "@/client/hooks/useUser";
import config from "@/config";
import { Link } from "@/client/components/ui/link";
import { useState } from "react";
import { Step } from "react-decision-tree-flow";
import toast from "react-hot-toast";
import { Button } from "@/client/components/ui/button";

function getEnvironmentVariables() {
  const GOOGLE_ID = process.env.NEXT_PUBLIC_GOOGLE_ID;
  const haveEnvironmentVariables = GOOGLE_ID !== undefined;

  if (!haveEnvironmentVariables) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Missing GOOGLE_ID");
    }
  }

  return {
    GOOGLE_ID: GOOGLE_ID as string,
  };
}

type Props = {
  onClickLoginOAuth(): Promise<unknown>;
};

export const OAuthStep = ({ onClickLoginOAuth: onClickoAuth }: Props) => {
  const user = useUser();

  const { GOOGLE_ID } = getEnvironmentVariables();
  const [isLoading, setIsLoading] = useState(false);

  const { open } = useScreenshotModal({
    url: "/images/instructions/google-oauth-instructions.jpg",
    title: "Google OAuth",
  });

  return (
    <Step name="oAuthStep">
      <div className="mx-auto flex flex-col gap-5 p-9">
        <GoogleWizardHeader />

        <div>
          <div className="mt-2 text-left">
            <p className="text-lg">
              Allow {config.appName} to access your Google workspace
            </p>

            <div className="badge badge-success text-muted-foreground mt-3 text-sm">
              You only need to do this once per domain
            </div>
          </div>
          <div
            className="mt-6 w-fit cursor-pointer text-lg font-semibold text-blue-400 hover:underline"
            onClick={open}>
            Click here to view images showing step by step instructions
          </div>
          <ol className="ml-4 mr-7 mt-8 list-decimal">
            <li className="listStyle">
              Ensure you have acess to the{" "}
              <strong>Google Workspace Admin Panel</strong>
            </li>
            <li className="listStyle">
              Go to your{" "}
              <Link
                href="https://admin.google.com/u/0/ac/owl/list?tab=configuredApps"
                target="_blank"
                rel="noopener noreferrer">
                Google Workspace Admin Panel
              </Link>
            </li>
            <li className="listStyle">
              Go to{" "}
              <strong>
                Security --&gt; Access and data control --&gt; API Controls
                --&gt; MANAGE THRID-PARTY APP ACCESS CONTROL
              </strong>
            </li>
            <li className="listStyle">
              Click{" "}
              <span className="font-bold">&quot;Configure New App&quot; </span>
              and then enter the following Client-ID in the search field
              <div className="bg-background border-border my-2 mt-3 flex gap-3 break-all rounded-md border p-4 text-gray-200">
                <code className="text-sm">{GOOGLE_ID}</code>

                <Button
                  variant="outline"
                  className="!px-4"
                  onClick={() => {
                    navigator.clipboard.writeText(GOOGLE_ID as string);
                    toast.success("Copied to clipboard", {
                      id: GOOGLE_ID.toString(),
                    });
                  }}>
                  Copy
                </Button>
              </div>
            </li>
            <li className="listStyle">
              Choose <strong>{config.appName}</strong> in the list
            </li>
            <li className="listStyle">
              Choose the units to configure access for
            </li>
            <li className="listStyle">
              Choose <strong>Trusted</strong> as the access type for Google data
            </li>
            <li className="listStyle">
              Approve {config.appName} to access your Google Workspace
            </li>
          </ol>
        </div>
      </div>
      <div className="border-border flex items-center justify-between gap-2 border-t px-10 py-5">
        <MailboxBackButton provider="google" disabled={isLoading} />
        <Button
          disabled={!user.canEdit}
          onClick={() => {
            setIsLoading(true);
            onClickoAuth();
          }}>
          Login
        </Button>
      </div>
    </Step>
  );
};
