import React from "react";
import { AddonsConfirmationMessageProps } from "./type";
export const AddonsConfiramtionMessage: React.FC<
  AddonsConfirmationMessageProps
> = ({ formatDate, formatTime, nextBillingDate }) => {
  return (
    <>
      <div className="confirmation-message">
        <div className="confirmation-content">
          <div className="confirmation-icon">✓</div>
          <div className="confirmation-text">
            Your billing update has been processed. Changes to reduced add-ons
            will take effect on your next billing cycle (
            {formatDate(nextBillingDate)} at {formatTime(nextBillingDate)}).
          </div>
        </div>
      </div>
    </>
  );
};
