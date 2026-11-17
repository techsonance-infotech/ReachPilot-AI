import { MailboxBackButton } from "@/client/components/mailboxes/MailboxBackButton";
import { Button } from "@/client/components/ui/button";
import { GoogleWizardHeader } from "@/client/components/wizards/mailbox/google/GoogleWizardHeader";
import { mailboxWizardTree } from "@/client/components/wizards/mailbox/google/GsuiteMailboxWizard";
import { useUser } from "@/client/hooks/useUser";
import { Link } from "@/client/components/ui/link";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import { ExternalLink } from "lucide-react";
import { Step, useControls } from "react-decision-tree-flow";

type SetupStepProps = {
  onClickNext?(): void;
};

export const SetupStep = ({ onClickNext }: SetupStepProps) => {
  const user = useUser();

  const {
    destinations: { authMethodStep },
  } = useControls<typeof mailboxWizardTree>();

  return (
    <Step name="setupStep">
      <div className="mx-auto flex flex-col gap-2.5 p-7 2xl:gap-5 2xl:p-9">
        <GoogleWizardHeader />

        <div className="flex">
          <div className="w-full">
            <p className="pt-3 text-lg">
              First, let&apos;s enable IMAP access
              for&nbsp;your&nbsp;Google&nbsp;account.
            </p>

            {/* Simple Direct Link Approach */}
            <div className="my-6">
              <div className="mb-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                <div className="text-center">
                  <h3 className="mb-3 text-lg font-semibold text-green-400">
                    Quick Access
                  </h3>
                  <Link
                    href="https://mail.google.com/mail/u/0/#settings/fwdandpop"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md border border-green-500/50 bg-zinc-800 px-6 py-3 font-semibold text-green-400 transition-all hover:border-green-400 hover:bg-green-500/20">
                    <ExternalLink className="h-5 w-5" />
                    Direct Link for Steps 1-4 (Assuming you are logged in to
                    Gmail)
                  </Link>
                  <p className="mt-3 text-sm text-green-300">
                    This will take you directly to Gmail's IMAP settings page.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                <ol className="ml-4 mr-4 list-decimal space-y-3 text-sm text-zinc-300 [&>li]:pl-2">
                  <li>On your computer, open Gmail.</li>
                  <li>
                    <span className="d-flex align-items-center">
                      Click the <Cog6ToothIcon className="inline h-4 w-4" />{" "}
                      gear icon in the top right corner.
                    </span>
                  </li>
                  <li>
                    Click{" "}
                    <span className="font-bold text-white">All Settings</span>.
                  </li>
                  <li>
                    Click the{" "}
                    <span className="font-bold text-white">
                      <Link
                        href="https://mail.google.com/mail/u/0/#settings/fwdandpop"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-400 hover:text-green-300">
                        Forwarding and POP/IMAP
                      </Link>
                    </span>{" "}
                    tab.
                  </li>
                  <li>
                    <span className="font-bold text-white">Enable IMAP</span>{" "}
                    and <span className="font-bold text-white">Save</span>
                    <br />
                    <div className="mt-2 text-sm font-medium text-yellow-400">
                      (Note: If you don't see "Enable IMAP", then you might have
                      already enabled it)
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-border flex items-center justify-between border-t px-7 py-5 2xl:px-9">
        <MailboxBackButton provider="google" />
        <Button
          onClick={onClickNext ?? authMethodStep}
          disabled={!user.canEdit}>
          Yes, IMAP has been enabled
        </Button>
      </div>
    </Step>
  );
};
