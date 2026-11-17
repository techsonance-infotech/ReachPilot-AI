import { ComponentProps } from "react";
import StepsWizard from "../common/stepWizard/StepWizard";

const googleAndOutlookSteps = [
  { id: "select-type", label: "Select Type" },
  { id: "connect-account", label: "Connect Account" },
  { id: "connection-option", label: "Connection Option" },
  { id: "setup", label: "Setup" },
  { id: "complete", label: "Complete" },
];

const anyProviderSteps = [
  { id: "select-type", label: "Select Type" },
  { id: "setup-imap", label: "Setup IMAP" },
  { id: "setup-smtp", label: "Setup SMTP" },
];

const getSteps = (provider: "google" | "outlook" | "any") => {
  if (provider === "google" || provider === "outlook") {
    return googleAndOutlookSteps;
  }

  return anyProviderSteps;
};

interface AddMailboxStepsWizardProps
  extends Omit<ComponentProps<typeof StepsWizard>, "steps"> {
  provider?: "google" | "outlook" | "any";
}

export const AddMailboxStepsWizard = ({
  provider = "google",
  ...props
}: AddMailboxStepsWizardProps) => {
  const steps = getSteps(provider);

  const completedSteps = Array.from(
    { length: props.currentStep ? props.currentStep - 1 : 0 },
    (_, index) => steps[index].id,
  );

  return (
    <StepsWizard steps={steps} completedSteps={completedSteps} {...props} />
  );
};
