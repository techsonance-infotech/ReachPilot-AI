"use client";

import { Wizard } from "react-decision-tree-flow";
import { TopActionBar } from "./TopActionBar";
import AddSmtpImapMailbox from "@/client/components/mailboxes/SmtpImapForm";

export const mailboxWizardTree = {
  imapStep: ["smtpStep"],
  smtpStep: [""],
};

export const AnyMailboxWizard = () => {
  return (
    <Wizard tree={mailboxWizardTree} first="imapStep">
      <TopActionBar provider="any" />
      <AddSmtpImapMailbox />
    </Wizard>
  );
};
