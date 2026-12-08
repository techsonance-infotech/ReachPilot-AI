import logger from "@/utils/log";
import { sendEmail } from "../mailgun";
import { CampaignRow, CreditType, WorkspaceRow } from "@reachpilot-ai/db";
import { getCreditTypeName } from "@/components/subscriptions/database";

/**
 * Interface for campaign pause notification parameters
 */
interface CampaignPauseNotificationParams {
    campaign: CampaignRow;
    workspace: WorkspaceRow;
    sellerPersonas: string[];
    workspaceOwnerEmail: string;
    reason: string;
    creditType: CreditType;
}

/**
 * Sends notification about a paused campaign to relevant stakeholders
 */
export async function sendCampaignPausedNotification(
    params: CampaignPauseNotificationParams,
) {
    const {
        campaign,
        workspace,
        sellerPersonas,
        workspaceOwnerEmail,
        reason,
        creditType: _creditType,
    } = params;

    try {
        // Create recipient list from workspace owners and seller personas
        const subRecipients: string[] = [];

        // Add seller persona owners if available
        if (sellerPersonas && sellerPersonas.length > 0) {
            sellerPersonas.forEach((owner_email) => {
                if (owner_email && !subRecipients.includes(owner_email)) {
                    subRecipients.push(owner_email);
                }
            });
        }

        // If no subRecipients, log warning and return
        if (subRecipients.length === 0) {
            logger.warn(
                "No subRecipients found for campaign pause notification",
                {
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                    reason,
                    workspaceOwnerEmail,
                },
            );
        }

        // Generate email subject
        const subject = `Campaign Paused: ${campaign.name}`;

        // Format credit information if available
        let displayReason = reason;

        const creditName = getCreditTypeName(_creditType);

        // Check if reason already contains credit information to avoid redundancy
        if (reason.includes(creditName)) {
            // Extract a cleaner reason that doesn't duplicate the credit info
            displayReason = "Credit limit reached";
        }

        // Build HTML email content with improved UI/UX
        const htmlContent = `
        <html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Campaign Paused</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9fafb; font-family: Arial, sans-serif; color: #1f2937;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    <tr>
      <td align="center" style="padding: 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #f59e0b; padding: 24px 32px;  text-align: left;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 600;color: #ffffff;">Campaign Paused</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 16px 0;">Your campaign <strong style="color: #111827;">"${campaign.name}"</strong> has been automatically paused.</p>

              <!-- Alert Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #fef3c7; border-left: 4px solid #d97706; border-radius: 4px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 8px 0; font-weight: 600; color: #d97706;">Reason for Pause</p>
                    <p style="margin: 0;">${displayReason}</p>
                  </td>
                </tr>
              </table>

              <!-- Info Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #f3f4f6; border-radius: 8px;">
                <tr>
                  <td style="padding-bottom: 8px;">
                    <strong style="display: inline-block; min-width: 120px;">Workspace:</strong>
                    <span>${workspace.name}</span>
                  </td>
                </tr>
                
                <tr>
                  <td>
                    <strong style="display: inline-block; min-width: 120px;">Credit Status:</strong>
                    <span>Insufficient ${creditName} credits </span>
                  </td>
                </tr>

              </table>

              <p style="margin: 16px 0 0 0; border-top: 1px solid #e5e7eb; padding-top: 16px; font-weight: 500;">
                You can restart this campaign from your InstSDR dashboard after adding more credits to your account.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f3f4f6; padding: 20px 32px; text-align: center; color: #374151; font-size: 14px;">
              <p style="margin: 0;">This is an automated message from the InstSDR platform. Please do not reply to this email.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>

        `;

        // Plain text version for email clients that don't support HTML
        const textContent = `
Campaign Paused: ${campaign.name}

Your campaign "${campaign.name}" has been automatically paused.

REASON FOR PAUSE: ${displayReason}

DETAILS:
• Workspace: ${workspace.name}
• Credit Name: ${creditName}

You can restart this campaign from your InstSDR dashboard after adding more credits to your account.

---
This is an automated message from the InstSDR platform. Please do not reply to this email.
        `;

        // Send notification
        await sendEmail({
            to: workspaceOwnerEmail,
            cc: subRecipients,
            subject,
            html: htmlContent,
            text: textContent,
        });

        logger.info(`Campaign pause notification email sent successfully`, {
            campaignId: campaign.id,
            campaignName: campaign.name,
            reason,
            workspaceOwnerEmail,
            recipientCount: subRecipients.length + 1,
            creditType: _creditType
                ? getCreditTypeName(_creditType)
                : undefined,
        });
    } catch (error) {
        logger.error("Failed to send campaign paused notification", {
            error,
            campaignId: campaign.id,
            campaignName: campaign.name,
            reason,
            workspaceOwnerEmail,
            creditType: _creditType
                ? getCreditTypeName(_creditType)
                : undefined,
        });
    }
}
