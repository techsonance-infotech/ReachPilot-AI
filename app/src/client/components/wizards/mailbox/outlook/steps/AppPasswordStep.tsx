import { useControls, Step } from "react-decision-tree-flow";
import { OutlookWizardHeader } from "../OutlookWizardHeader";
import { mailboxWizardTree } from "../OutlookMailboxWizard";
import {
  AppPasswordFormValues,
  AppPasswordForm,
} from "@/client/components/forms/AppPasswordForm";
import { Link } from "@/client/components/ui/link";
import { useScreenshotModal } from "@/client/components/modals/screenshot/hooks/useScreenshotModal";

type AppPasswordStepProps = {
  onClickLoginAppPassword(values: AppPasswordFormValues): Promise<unknown>;
  errorMessage?: string;
};

export function AppPasswordStep({
  onClickLoginAppPassword: onClickAppPassword,
  errorMessage,
}: AppPasswordStepProps) {
  const { open } = useScreenshotModal({
    url: "/images/instructions/outlook-app-password.jpg",
    title: "Outlook App Password",
  });
  const { back } = useControls<typeof mailboxWizardTree>();

  return (
    <Step name="appPasswordStep">
      <div className="flex flex-col gap-5 p-10 pb-0">
        <OutlookWizardHeader />

        <div className="text-md mt-4">
          <div className="text-left text-lg">
            Enable 2-step verification & generate App password
          </div>
          <ol className="ml-4 mt-4 list-decimal">
            <li className="listStyle">
              Go to your Outlook Account&apos;s{" "}
              <Link
                href="https://account.microsoft.com/security"
                target="_blank"
                rel="noopener noreferrer">
                Security Settings
              </Link>{" "}
              page and enable{" "}
              <Link
                href="https://account.live.com/proofs/manage/additional"
                target="_blank"
                rel="noopener noreferrer">
                2-step verification
              </Link>
            </li>
            <li className="listStyle">
              Create an{" "}
              <Link
                href="https://account.live.com/proofs/AppPassword"
                target="_blank"
                rel="noopener noreferrer">
                App password
              </Link>
            </li>
            <li className="listStyle">Copy the app password</li>
          </ol>

          <div
            className="mb-10 mt-6 w-fit cursor-pointer text-lg font-semibold text-blue-400 hover:underline"
            onClick={open}>
            View screenshot
          </div>

          <AppPasswordForm
            onSubmit={onClickAppPassword}
            onClickBack={back}
            emailPlaceholder="alex@outlook.com"
            errorMessage={errorMessage}
          />
        </div>
      </div>
    </Step>
  );
}
