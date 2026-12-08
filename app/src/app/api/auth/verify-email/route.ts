import { emailVerificationBody } from "@/common/models/email-verification";
import { route } from "@/server/utils/routes";
import { ApiError } from "@/common/models/api/ApiError";
import config from "@/server/config";
import { getEmailVerification } from "@/server/services/million-verifier";
import { isFreeEmailAddress } from "@/common/utils/emails/free-emails";
import { sendAdminNotification } from "@/server/services/admin-notifications";
import { checkEmailInBypassList } from "@/server/components/bypass-email-verification/database";

async function handleEmailVerification(email: string) {
    const freeEmailDomainErrMessage =
        "Only business emails are allowed to prevent spam. Contact help@reachpilot.ai if you need to sign in.";

    // First check if email is in bypass list - if so, allow immediately
    const isInBypassList = await checkEmailInBypassList(email);
    if (isInBypassList) {
        return; // Allow registration without any further checks
    }

    const isFreeEmail = isFreeEmailAddress(email);
    if (isFreeEmail) {
        // Send admin notification for blocked free email
        await sendAdminNotification({
            subject: `🚫 Blocked Free Email Registration: ${email}`,
            html: `
                <h2>🚫 Free Email Registration Blocked</h2>
                <p>A user tried to register with a free email domain and was blocked.</p>
                
                <h3>Email Details:</h3>
                <table style="border-collapse: collapse; margin: 20px 0;">
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Reason:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">Free email domain detected</td>
                    </tr>
                </table>
                
                <p><strong>Action Required:</strong> If this is a legitimate business user, add their email to the bypass list at: <a href="${config.app.URL}/api/bypass-email-verification">/api/bypass-email-verification</a></p>
            `,
            text: `
🚫 Free Email Registration Blocked

A user tried to register with a free email domain and was blocked.

Email Details:
- Email: ${email}
- Reason: Free email domain detected

Action Required: If this is a legitimate business user, add their email to the bypass list.
            `,
        });

        throw new ApiError({
            message: freeEmailDomainErrMessage,
            status: 403,
        });
    }

    const emailVerification = await getEmailVerification(email);

    // Block free emails detected by MillionVerifier
    if (emailVerification.free) {
        // Send admin notification for MillionVerifier blocked email
        await sendAdminNotification({
            subject: `🚫 Blocked Free Email (MillionVerifier): ${email}`,
            html: `
                <h2>🚫 Free Email Registration Blocked by MillionVerifier</h2>
                <p>A user tried to register with an email that MillionVerifier flagged as a free email.</p>
                
                <h3>Email Details:</h3>
                <table style="border-collapse: collapse; margin: 20px 0;">
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Quality:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.quality}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Result:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.result}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Result Code:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.resultcode}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Sub Result:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.subresult}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Free Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.free ? "Yes" : "No"}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Role Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.role ? "Yes" : "No"}</td>
                    </tr>
                </table>
                
                <p><strong>Action Required:</strong> If this is a legitimate business user, add their email to the bypass list at: <a href="${config.app.URL}/api/bypass-email-verification">/api/bypass-email-verification</a></p>
            `,
            text: `
🚫 Free Email Registration Blocked by MillionVerifier

A user tried to register with an email that MillionVerifier flagged as a free email.

Email Details:
- Email: ${email}
- Quality: ${emailVerification.quality}
- Result: ${emailVerification.result}
- Result Code: ${emailVerification.resultcode}
- Sub Result: ${emailVerification.subresult}
- Free Email: ${emailVerification.free ? "Yes" : "No"}
- Role Email: ${emailVerification.role ? "Yes" : "No"}

Action Required: If this is a legitimate business user, add their email to the bypass list.
            `,
        });

        throw new ApiError({
            message: freeEmailDomainErrMessage,
            status: 403,
        });
    }

    // If email is not free but is risky, allow registration but notify admins
    if (!emailVerification.free && emailVerification.quality === "risky") {
        await sendAdminNotification({
            subject: `⚠️ Risky Email Registration: ${email}`,
            html: `
                <h2>⚠️ Risky Email Registration Detected</h2>
                <p>A user has registered with an email that is flagged as "risky" by MillionVerifier, but is not a free email.</p>
                
                <h3>Email Details:</h3>
                <table style="border-collapse: collapse; margin: 20px 0;">
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Quality:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.quality}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Result:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.result}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Result Code:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.resultcode}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Sub Result:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.subresult}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Free Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.free ? "Yes" : "No"}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Role Email:</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${emailVerification.role ? "Yes" : "No"}</td>
                    </tr>
                </table>
                
                <p><strong>Action:</strong> Registration was allowed since this is not a free email, but please monitor this user for any suspicious activity.</p>
            `,
            text: `
⚠️ Risky Email Registration Detected

A user has registered with an email that is flagged as "risky" by MillionVerifier, but is not a free email.

Email Details:
- Email: ${email}
- Quality: ${emailVerification.quality}
- Result: ${emailVerification.result}
- Result Code: ${emailVerification.resultcode}
- Sub Result: ${emailVerification.subresult}
- Free Email: ${emailVerification.free ? "Yes" : "No"}
- Role Email: ${emailVerification.role ? "Yes" : "No"}

Action: Registration was allowed since this is not a free email, but please monitor this user for any suspicious activity.
            `,
        });
    }

    // Allow all non-free emails regardless of quality/result
    // The old logic that blocked non-"ok" results is removed
}

export const POST = route(
    {
        body: emailVerificationBody,
    },
    async function ({ body }) {
        if (!config.env.PROD) {
            return;
        }

        if (body.email.includes("+") || body.email.includes(" ")) {
            throw new ApiError({
                message: "Email aliases are not allowed",
                status: 400,
            });
        }

        await handleEmailVerification(body.email);
    },
);
