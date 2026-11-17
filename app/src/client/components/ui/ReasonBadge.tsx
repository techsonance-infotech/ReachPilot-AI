import React from "react";
import { getReasonDisplay, getReasonColorScheme, getReasonSeverity } from "../../utils/reasonDisplay";

interface ReasonBadgeProps {
  status: string;
  error?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Reusable badge component for displaying contact processing reasons
 * Can be used throughout the application for consistent reason display
 */
export const ReasonBadge: React.FC<ReasonBadgeProps> = ({
  status,
  error,
  size = "md",
  className = "",
}) => {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1.5 text-xs",
    lg: "px-4 py-2 text-sm",
  };

  const severity = getReasonSeverity(status);
  const displayText = getReasonDisplay(status, error);
  const colorScheme = getReasonColorScheme(status);

  return (
    <span
      className={`
        inline-flex items-center rounded-full font-medium border
        ${sizeClasses[size]}
        ${colorScheme}
        ${className}
      `}
      title={`Severity: ${severity} - ${displayText}`}
    >
      {displayText}
    </span>
  );
};

export default ReasonBadge;
