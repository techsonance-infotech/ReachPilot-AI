"use client";

import { Wizard } from "react-decision-tree-flow";

import OutlookMailboxWizardSteps from "./OutlookMailboxWizardSteps";
import { TopActionBar } from "../TopActionBar";

export const mailboxWizardTree = {
  authMethodStep: ["oAuthStep", "appPasswordStep"],
  appPasswordStep: [""],
  oAuthStep: [""],
};

export const OutlookMailboxWizard = () => {
  return (
    <Wizard tree={mailboxWizardTree} first="authMethodStep">
      <TopActionBar provider="outlook" />
      <main className="flex min-h-screen justify-center py-12">
        <section className="w-full">
          <OutlookMailboxWizardSteps />
        </section>
      </main>
    </Wizard>
  );
};
