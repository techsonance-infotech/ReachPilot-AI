"use client";

import { Wizard } from "react-decision-tree-flow";

import GsuiteMailboxWizardSteps from "./GsuiteMailboxWizardSteps";
import { TopActionBar } from "../TopActionBar";

export const mailboxWizardTree = {
  setupStep: ["authMethodStep"],
  authMethodStep: ["oAuthStep", "appPasswordStep"],
  appPasswordStep: [""],
  oAuthStep: [""],
};

export const GsuiteMailboxWizard = () => {
  return (
    <Wizard tree={mailboxWizardTree} first="setupStep">
      <TopActionBar provider="google" />

      <main className="flex min-h-screen justify-center py-12">
        <GsuiteMailboxWizardSteps />
      </main>
    </Wizard>
  );
};
