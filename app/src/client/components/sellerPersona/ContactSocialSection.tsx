import { LinkedInAccount, PersonaFormikProps } from "./formTypes";
import { MailboxSelectionSection } from "./MailboxSelectionSection";
import { LinkedInSelectionSection } from "./LinkedInSelectionSection";
import { MailboxRow } from "@reachpilot-ai/db";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";

interface ContactSocialSectionProps {
  formik: PersonaFormikProps;
  mailboxes?: Pick<MailboxRow, "id" | "email">[];
  linkedinAccounts: LinkedInAccount[];
  sellerPersona?: SellerPersonaRowWithMailboxes | null;
}

export const ContactSocialSection = ({
  formik,
  mailboxes,
  linkedinAccounts,
  sellerPersona,
}: ContactSocialSectionProps) => {
  return (
    <div className="card-gradient relative mb-8 overflow-hidden rounded-lg border border-zinc-800/50 p-6">
      <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-500/20 via-blue-400/40 to-purple-400/20"></div>
      <h2 className="mb-2 text-xl font-semibold">
        Associated Mailboxes and LinkedIn Accounts
      </h2>
      <p className="mb-6 text-sm text-zinc-400">
        Connect your mailboxes and LinkedIn accounts for campaigns
      </p>

      <MailboxSelectionSection
        formik={formik}
        mailboxes={mailboxes}
        sellerPersona={sellerPersona}
      />

      <LinkedInSelectionSection
        formik={formik}
        linkedinAccounts={linkedinAccounts}
      />
    </div>
  );
};
