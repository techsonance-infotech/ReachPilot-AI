"use client";

import {
  AppPasswordForm,
  AppPasswordFormValues,
} from "@/client/components/forms/AppPasswordForm";
import { useScreenshotModal } from "@/client/components/modals/screenshot/hooks/useScreenshotModal";
import { GoogleWizardHeader } from "@/client/components/wizards/mailbox/google/GoogleWizardHeader";
import { Link } from "@/client/components/ui/link";
import { Step } from "react-decision-tree-flow";

type AppPasswordStepProps = {
  onClickLoginAppPassword(values: AppPasswordFormValues): Promise<unknown>;
  errorMessage?: string;
};

export function AppPasswordStep({
  onClickLoginAppPassword,
  errorMessage,
}: AppPasswordStepProps) {
  const { open } = useScreenshotModal({
    url: "/images/instructions/google-app-password.jpg",
    title: "Google App Password",
  });

  return (
    <Step name="appPasswordStep">
      <div className="flex flex-col gap-5 px-10 py-12 pb-0">
        <GoogleWizardHeader />

        <div className="mt-4 text-base">
          <div className="text-left text-lg text-gray-200">
            Enable 2-step verification & generate App password
          </div>
          <ol className="ml-4 mt-4 list-decimal">
            <li className="listStyle">
              Go to your Google Account&apos;s{" "}
              <Link
                href="https://myaccount.google.com/security"
                target="_blank"
                rel="noopener noreferrer">
                Security Settings
              </Link>{" "}
              page and enable{" "}
              <Link
                href="https://myaccount.google.com/signinoptions/two-step-verification"
                target="_blank"
                rel="noopener noreferrer">
                2-step verification
              </Link>
            </li>
            <li className="listStyle">
              Create an{" "}
              <Link
                href="https://myaccount.google.com/apppasswords"
                target="_blank"
                rel="noopener noreferrer">
                App password
              </Link>
              <br />
              <span className="text-sm text-zinc-400">
                URL:{" "}
                <Link
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300">
                  https://myaccount.google.com/apppasswords
                </Link>
              </span>
            </li>
            <li className="listStyle">
              In the "To create a new app specific password, type a name for it
              below..." enter{" "}
              <span className="font-bold text-white">ReachPilot-AI</span> and click{" "}
              <span className="font-bold text-white">"Create"</span>. This will
              show up the app password.
            </li>
            <li className="listStyle">Copy the app password</li>
          </ol>

          <div
            className="mb-10 mt-6 w-fit cursor-pointer text-lg font-semibold text-blue-400 hover:underline"
            onClick={open}>
            View screenshot - Steps 3 & 4: Creating ReachPilot-AI app password in
            Google
          </div>

          <AppPasswordForm
            onSubmit={onClickLoginAppPassword}
            emailPlaceholder="alex@gmail.com"
            errorMessage={errorMessage}
          />
        </div>
      </div>
    </Step>
  );
}
