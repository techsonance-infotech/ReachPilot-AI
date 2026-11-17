/**
 * Utility functions for displaying reasons based on next_action_status and error fields
 * Used across components that need to show contact processing status and errors
 */

export type ContactStatus = 
  | "error"
  | "not_fit"
  | "unable_to_enrich"
  | "enrich_contact"
  | "send_email_1"
  | "send_email_2"
  | "send_email_3"
  | "send_email_4"
  | "completed"
  | string;

/**
 * Get user-friendly display text for a contact status
 */
export const getReasonDisplay = (status: string, error?: string | null): string => {
  // If there's a specific error message, prioritize it but format it nicely
  if (error) {
    // Handle JSON error objects
    try {
      const errorObj = JSON.parse(error);
      if (errorObj.error_message) {
        return errorObj.error_message;
      }
      if (errorObj.message) {
        return errorObj.message;
      }
    } catch {
      // Not JSON, use as-is but clean it up
      return error.length > 100 ? `${error.substring(0, 100)}...` : error;
    }
  }
  
  // Provide user-friendly messages for each status
  switch (status) {
    case "error":
      return "Processing error occurred";
    case "not_fit":
      return "Lead does not fit campaign criteria";
    case "unable_to_enrich":
      return "Unable to enrich lead data - insufficient information available";
    case "enrich_contact":
      return "Contact enrichment in progress";
    case "send_email_1":
      return "Waiting to send first email";
    case "send_email_2":
      return "Waiting to send second email";
    case "send_email_3":
      return "Waiting to send third email";
    case "send_email_4":
      return "Waiting to send fourth email";
    case "completed":
      return "Campaign sequence completed";
    default:
      return status ? status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Unknown reason";
  }
};

/**
 * Get contextual information or suggestions for a contact status
 */
export const getReasonContext = (status: string): string | null => {
  switch (status) {
    case "error":
      return "This contact encountered a processing error. The system will retry automatically.";
    case "not_fit":
      return "This contact doesn't match your campaign's targeting criteria (job title, company size, industry, etc.).";
    case "unable_to_enrich":
      return "We couldn't find enough information to enrich this contact's data. This may be due to limited public information or privacy settings.";
    case "enrich_contact":
      return "Contact enrichment is currently in progress. This should complete shortly.";
    case "send_email_1":
    case "send_email_2":
    case "send_email_3":
    case "send_email_4":
      return "This contact is queued for email sending but hasn't been processed yet.";
    case "completed":
      return "This contact has completed the entire email sequence.";
    default:
      return null;
  }
};

/**
 * Get color scheme for a contact status (Tailwind CSS classes)
 */
export const getReasonColorScheme = (status: string): string => {
  switch (status) {
    case "error":
      return "bg-red-600/20 text-red-400 border-red-600/30";
    case "not_fit":
      return "bg-orange-600/20 text-orange-400 border-orange-600/30";
    case "unable_to_enrich":
      return "bg-yellow-600/20 text-yellow-400 border-yellow-600/30";
    case "enrich_contact":
      return "bg-blue-600/20 text-blue-400 border-blue-600/30";
    case "send_email_1":
    case "send_email_2":
    case "send_email_3":
    case "send_email_4":
      return "bg-purple-600/20 text-purple-400 border-purple-600/30";
    case "completed":
      return "bg-green-600/20 text-green-400 border-green-600/30";
    default:
      return "bg-zinc-600/20 text-zinc-400 border-zinc-600/30";
  }
};

/**
 * Get severity level for a contact status (for sorting or prioritization)
 */
export const getReasonSeverity = (status: string): 'critical' | 'warning' | 'info' | 'success' => {
  switch (status) {
    case "error":
      return "critical";
    case "not_fit":
    case "unable_to_enrich":
      return "warning";
    case "enrich_contact":
    case "send_email_1":
    case "send_email_2":
    case "send_email_3":
    case "send_email_4":
      return "info";
    case "completed":
      return "success";
    default:
      return "info";
  }
};

/**
 * Check if a status represents a skipped contact (for filtering)
 */
export const isSkippedStatus = (status: string): boolean => {
  return ["error", "not_fit", "unable_to_enrich"].includes(status);
};

/**
 * Check if a status represents an active/processing contact
 */
export const isActiveStatus = (status: string): boolean => {
  return ["enrich_contact", "send_email_1", "send_email_2", "send_email_3", "send_email_4"].includes(status);
};

/**
 * Check if a status represents a completed contact
 */
export const isCompletedStatus = (status: string): boolean => {
  return status === "completed";
};
