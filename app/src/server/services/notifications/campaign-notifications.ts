import { CampaignRow, WorkspaceRow } from "@reachpilot-ai/db";
import { sendEmail } from "../mailgun";
import logger from "../../utils/log";
import { getOrigin } from "@/common/utils/convert";

/**
 * Interface for campaign pause notification parameters
 */
interface CampaignPauseNotificationParams {
    campaign: Pick<CampaignRow, "id" | "name">;
    workspace: Pick<WorkspaceRow, "id" | "name">;
    sellerPersonas: string[];
    workspaceOwnerEmail: string;
    reason: string;
}

/**
 * Interface for campaign resume notification parameters
 */
interface CampaignResumeNotificationParams {
    campaign: Pick<CampaignRow, "id" | "name">;
    workspace: Pick<WorkspaceRow, "id" | "name">;
    sellerPersonas: string[];
    workspaceOwnerEmail: string;
}

/**
 * Interface for batch campaign resume notification parameters
 */
interface CampaignsBatchResumeNotificationParams {
    campaigns: Array<{
        id: string;
        name: string;
        workspaceId: string;
    }>;
    workspaceOwnerEmail: string;
    reason: string;
    // Multiple workspaces might be involved
    subscriptionId: string;
}

/**
 * Sends notification about a paused campaign to relevant stakeholders
 */
export async function sendCampaignPausedNotification(
    params: CampaignPauseNotificationParams,
) {
    const { campaign, workspace, sellerPersonas, workspaceOwnerEmail, reason } =
        params;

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
        const subject = `Action Required: Please Reconnect Your LinkedIn Account - Campaign "${campaign.name}" Paused`;

        // Build HTML email content with improved UI/UX
        const htmlContent = `
        <html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Action Required: Please Reconnect Your LinkedIn Account</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9fafb; font-family: Arial, sans-serif; color: #1f2937;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    <tr>
      <td align="center" style="padding: 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #dc2626; padding: 24px 32px; text-align: left;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 600; color: #ffffff;">⚠️ Action Required: Please Reconnect Your LinkedIn Account</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 16px 0; font-size: 16px;">Your campaign <strong style="color: #111827;">"${campaign.name}"</strong> has been automatically paused because your LinkedIn account needs to be reconnected.</p>

              <!-- Alert Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #fee2e2; border-left: 4px solid #dc2626; border-radius: 4px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 8px 0; font-weight: 600; color: #dc2626;">Why This Happened</p>
                    <p style="margin: 0;">Your LinkedIn session has expired and requires re-authentication to ensure continuous campaign operation.</p>
                  </td>
                </tr>
              </table>

              <!-- Info Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #f3f4f6; border-radius: 8px;">
                <tr>
                  <td>
                    <p style="margin: 0; padding-bottom: 8px;"><strong>Campaign Details:</strong></p>
                    <ul style="margin: 0; padding-left: 20px;">
                      <li style="margin-bottom: 8px;">Campaign Name: ${campaign.name}</li>
                      <li style="margin-bottom: 8px;">Campaign ID: ${campaign.id}</li>
                      <li style="margin-bottom: 8px;">Workspace: ${workspace.name}</li>
                      <li style="margin-bottom: 8px;">Workspace ID: ${workspace.id}</li>
                      <li>Status: Paused</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- Action Required Section -->
              <table width="100%" style="margin: 24px 0;">
                <tr>
                  <td align="center">
                    <p style="margin: 0 0 20px 0; font-weight: 600; font-size: 18px;">Required Action</p>
                    <a href="${getOrigin()}/settings/linkedin" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 500; text-align: center;">Reconnect LinkedIn Account</a>
                  </td>
                </tr>
              </table>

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
ACTION REQUIRED: LinkedIn Relogin Needed - Campaign "${campaign.name}" Paused

Your campaign "${campaign.name}" has been automatically paused because your LinkedIn account needs to be reconnected.

WHY THIS HAPPENED:
Your LinkedIn session has expired and requires re-authentication to ensure continuous campaign operation.

CAMPAIGN DETAILS:
• Campaign Name: ${campaign.name}
• Campaign ID: ${campaign.id}
• Workspace: ${workspace.name}
• Workspace ID: ${workspace.id}
• Status: Paused

REQUIRED ACTION:
Please reconnect your LinkedIn account by visiting: ${getOrigin()}/settings/linkedin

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

        logger.info(`LinkedIn relogin notification email sent successfully`, {
            campaignId: campaign.id,
            campaignName: campaign.name,
            reason,
            workspaceOwnerEmail,
            recipientCount: subRecipients.length + 1,
        });
    } catch (error) {
        logger.error("Failed to send LinkedIn relogin notification", {
            error,
            campaignId: campaign.id,
            campaignName: campaign.name,
            reason,
            workspaceOwnerEmail,
        });
    }
}

/**
 * Sends notification about a resumed campaign to relevant stakeholders
 */
export async function sendCampaignResumeNotification(
    params: CampaignResumeNotificationParams,
) {
    const { campaign, workspace, sellerPersonas, workspaceOwnerEmail } = params;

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
                "No subRecipients found for campaign resume notification",
                {
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                    workspaceOwnerEmail,
                },
            );
        }

        // Generate email subject
        const subject = `Great News! Your LinkedIn Campaign "${campaign.name}" Has Been Resumed`;

        // Build HTML email content with improved UI/UX
        const htmlContent = `
        <html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Campaign Resumed Successfully</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9fafb; font-family: Arial, sans-serif; color: #1f2937;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    <tr>
      <td align="center" style="padding: 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #2563eb; padding: 24px 32px; text-align: left;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 600; color: #ffffff;">✅ Campaign Successfully Resumed!</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 16px 0; font-size: 16px;">Excellent! Your LinkedIn campaign <strong style="color: #111827;">"${campaign.name}"</strong> has been successfully resumed and is now running smoothly.</p>

              <!-- Success Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #dbeafe; border-left: 4px solid #2563eb; border-radius: 4px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 8px 0; font-weight: 600; color: #2563eb;">What This Means</p>
                    <p style="margin: 0;">Your campaign is now actively sending messages and connecting with prospects. All systems are operational and your outreach efforts are back on track!</p>
                  </td>
                </tr>
              </table>

              <!-- Info Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #f3f4f6; border-radius: 8px;">
                <tr>
                  <td>
                    <p style="margin: 0; padding-bottom: 8px;"><strong>Campaign Details:</strong></p>
                    <ul style="margin: 0; padding-left: 20px;">
                      <li style="margin-bottom: 8px;">Campaign Name: ${campaign.name}</li>
                      <li style="margin-bottom: 8px;">Campaign ID: ${campaign.id}</li>
                      <li style="margin-bottom: 8px;">Workspace: ${workspace.name}</li>
                      <li style="margin-bottom: 8px;">Workspace ID: ${workspace.id}</li>
                      <li>Status: Running</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- Next Steps Section -->
              <table width="100%" style="margin: 24px 0;">
                <tr>
                  <td>
                    <p style="margin: 0 0 16px 0; font-weight: 600; font-size: 18px;">What's Next?</p>
                    <ul style="margin: 0; padding-left: 20px;">
                      <li style="margin-bottom: 8px;">Monitor your campaign performance in the dashboard</li>
                      <li style="margin-bottom: 8px;">Check for new responses and engagement</li>
                      <li style="margin-bottom: 8px;">Review analytics to optimize your outreach</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- Dashboard Link -->
              <table width="100%" style="margin: 24px 0;">
                <tr>
                  <td align="center">
                    <a href="${getOrigin()}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 500; text-align: center;">View Dashboard</a>
                  </td>
                </tr>
              </table>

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
✅ GREAT NEWS! Your LinkedIn Campaign "${campaign.name}" Has Been Resumed

Excellent! Your LinkedIn campaign "${campaign.name}" has been successfully resumed and is now running smoothly.

WHAT THIS MEANS:
Your campaign is now actively sending messages and connecting with prospects. All systems are operational and your outreach efforts are back on track!

CAMPAIGN DETAILS:
• Campaign Name: ${campaign.name}
• Campaign ID: ${campaign.id}
• Workspace: ${workspace.name}
• Workspace ID: ${workspace.id}
• Status: Running

WHAT'S NEXT:
• Monitor your campaign performance in the dashboard
• Check for new responses and engagement
• Review analytics to optimize your outreach

VIEW YOUR CAMPAIGN: ${getOrigin()}/campaigns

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

        logger.info(`Campaign resume notification email sent successfully`, {
            campaignId: campaign.id,
            campaignName: campaign.name,
            workspaceOwnerEmail,
            recipientCount: subRecipients.length + 1,
        });
    } catch (error) {
        logger.error("Failed to send campaign resume notification", {
            error,
            campaignId: campaign.id,
            campaignName: campaign.name,
            workspaceOwnerEmail,
        });
    }
}

/**
 * Sends a single notification about multiple resumed campaigns to the workspace owner
 */
export async function sendCampaignsBatchResumeNotification(
    params: CampaignsBatchResumeNotificationParams,
) {
    const { campaigns, subscriptionId, workspaceOwnerEmail, reason } = params;

    try {
        if (campaigns.length === 0) {
            logger.warn("No campaigns provided for batch resume notification");
            return;
        }

        // Generate email subject with proper singular/plural form
        const campaignCount = campaigns.length;
        const subject =
            campaignCount === 1
                ? "1 Paused Campaign Automatically Resumed After Plan Upgrade"
                : `${campaignCount} Paused Campaigns Automatically Resumed After Plan Upgrade`;

        // Create campaign list HTML
        const campaignListHtml = campaigns
            .map(
                (campaign) => `
                <tr>
                  <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
                    ${campaign.name}
                  </td>
                  <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
                    ${campaign.id}
                  </td>
                </tr>
              `,
            )
            .join("");

        // Create campaign list text
        const campaignListText = campaigns
            .map((campaign) => `• ${campaign.name} (ID: ${campaign.id})`)
            .join("\n");

        // Build HTML email content with improved UI/UX
        const htmlContent = `
        <html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Campaigns Automatically Resumed</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f9fafb; font-family: Arial, sans-serif; color: #1f2937;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    <tr>
      <td align="center" style="padding: 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #2563eb; padding: 24px 32px; text-align: left;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 600; color: #ffffff;">✅ Campaigns Automatically Resumed</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px;">
                            <p style="margin: 0 0 16px 0; font-size: 16px;">Great news! After your plan upgrade, ${
                                campaignCount === 1
                                    ? '<strong style="color: #111827;">1 previously paused campaign</strong> has'
                                    : `<strong style="color: #111827;">${campaignCount} previously paused campaigns</strong> have`
                            } been automatically resumed.</p>

              <!-- Success Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #dbeafe; border-left: 4px solid #2563eb; border-radius: 4px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 8px 0; font-weight: 600; color: #2563eb;">Reason for Resume</p>
                    <p style="margin: 0;">${reason}</p>
                  </td>
                </tr>
              </table>

              <!-- Campaign List -->
              <p style="margin: 24px 0 8px 0; font-weight: 600; font-size: 18px;">Resumed Campaigns:</p>
              <table width="100%" style="border-collapse: collapse; margin-bottom: 24px;">
                <thead>
                  <tr style="background-color: #f3f4f6;">
                    <th style="padding: 12px; text-align: left; border-bottom: 2px solid #d1d5db;">Campaign Name</th>
                    <th style="padding: 12px; text-align: left; border-bottom: 2px solid #d1d5db;">Campaign ID</th>
                  </tr>
                </thead>
                <tbody>
                  ${campaignListHtml}
                </tbody>
              </table>

              <!-- Info Box -->
              <table width="100%" style="margin: 24px 0; padding: 16px 20px; background-color: #f3f4f6; border-radius: 8px;">
                <tr>
                  <td>
                                        <p style="margin: 0; padding-bottom: 8px;"><strong>Summary:</strong></p>
                    <ul style="margin: 0; padding-left: 20px;">
                      <li>Total Paused Campaigns Resumed: ${campaignCount}</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- Dashboard Link -->
              <table width="100%" style="margin: 24px 0;">
                <tr>
                  <td align="center">
                    <a href="${getOrigin()}/campaigns" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 500; text-align: center;">View Campaigns</a>
                  </td>
                </tr>
              </table>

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
${
    campaignCount === 1
        ? "✅ 1 PAUSED CAMPAIGN AUTOMATICALLY RESUMED"
        : `✅ ${campaignCount} PAUSED CAMPAIGNS AUTOMATICALLY RESUMED`
}

${
    campaignCount === 1
        ? "Great news! After your plan upgrade, 1 previously paused campaign has been automatically resumed."
        : `Great news! After your plan upgrade, ${campaignCount} previously paused campaigns have been automatically resumed.`
}

REASON FOR RESUME:
${reason}

RESUMED CAMPAIGNS:
${campaignListText}

SUMMARY:
• Total Paused Campaigns Resumed: ${campaignCount}

VIEW YOUR CAMPAIGNS: ${getOrigin()}/campaigns

---
This is an automated message from the InstSDR platform. Please do not reply to this email.
        `;

        // Send notification
        await sendEmail({
            to: workspaceOwnerEmail,
            cc: [],
            subject,
            html: htmlContent,
            text: textContent,
        });

        logger.info(
            `Batch campaign resume notification email sent successfully`,
            {
                campaignCount: campaigns.length,
                subscriptionId,
                workspaceOwnerEmail,
                reason,
            },
        );
    } catch (error) {
        logger.error("Failed to send batch campaign resume notification", {
            error,
            campaignCount: campaigns.length,
            subscriptionId,
            workspaceOwnerEmail,
            reason,
        });
    }
}
