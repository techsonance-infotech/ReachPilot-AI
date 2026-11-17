"use client";

import React from "react";
import { Check } from "lucide-react";
import styles from "./StepWizard.module.css";

/**
 * Step object type definition
 */
type Step = {
  id: string | number;
  label: string;
};

/**
 * Props definition for StepsWizard Component
 */
interface StepsWizardProps {
  steps: Step[];
  currentStep?: number;
  completedSteps?: (string | number)[];
  progressWidth?: string;
  statusText?: string;
  StepContainerClassName?: string;
  stepMainContainer?: string;
  children?: React.ReactNode;
}

/**
 * StepsWizard Component - A reusable steps wizard
 */
const StepsWizard: React.FC<StepsWizardProps> = ({
  steps = [],
  currentStep = 1,
  completedSteps = [],
  progressWidth,
  StepContainerClassName = "",
  statusText,
  children,
  stepMainContainer = "",
}) => {
  // Calculate the progress width if not provided explicitly
  const calculatedProgressWidth =
    progressWidth ||
    (() => {
      if (steps.length <= 1) {
        return "100%";
      }

      const stepsCompleted = Math.max(0, currentStep - 1);
      const percentPerStep = 100 / (steps.length - 1);
      return `${Math.min(100, stepsCompleted * percentPerStep)}%`;
    })();

  return (
    <div
      className={`mx-auto max-w-6xl px-6 pb-6 lg:px-12 ${stepMainContainer}`}>
      {/* Step Progress */}
      <div className="mb-10">
        <div className={`${styles.stepsContainer} ${StepContainerClassName}`}>
          <div className={styles.stepsTrack}>
            <div
              className={styles.stepsProgress}
              style={{ width: calculatedProgressWidth }}></div>

            <div className={styles.stepsPoints}>
              {steps.map((step, index) => {
                const stepNumber = index + 1;
                const isActive = currentStep >= stepNumber;
                const isCompleted = completedSteps.includes(step.id);

                return (
                  <div
                    key={step.id}
                    className={`${styles.stepPoint} ${isActive ? styles.active : ""} ${isCompleted ? styles.complete : ""}`}>
                    <div className={styles.stepPointOuter}>
                      <div className={styles.stepPointInner}>
                        {isCompleted ? (
                          <Check className={styles.stepCheck} />
                        ) : (
                          stepNumber
                        )}
                      </div>
                    </div>
                    <div className={styles.stepLabel}>
                      <span className={styles.stepText}>{step.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step description */}
        {statusText && (
          <div className="mb-6 mt-4 text-center">
            <p className="text-sm text-zinc-400">{statusText}</p>
          </div>
        )}
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
};

export default StepsWizard;

// Usage

// const list = [
//   {
//     id: 1,
//     label: "Contact Import",
//   },
//   {
//     id: 2,
//     label: "about",
//   },
//   {
//     id: 3,
//     label: "Image",
//   },
// ];

// const [currentStep, setCurrentStep] = useState(1);

// <StepsWizard steps={list} currentStep={currentStep} completedSteps={[1, 2]}>
//   Content.....
// </StepsWizard>;
