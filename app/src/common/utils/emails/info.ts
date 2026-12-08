import { EmailRow, emailStatus } from "@reachpilot-ai/db";

/**
 * Gets the date of the email to be shown in the UI
 */
export function getEmailDate(email: EmailRow) {
    let date;

    switch (email.status) {
        case emailStatus.Values.Scheduled:
            date = email.send_at ?? email.created_at;
            break;
        case emailStatus.Values.Sent:
        case emailStatus.Values.Bounced:
            date = email.sent_at ?? email.created_at;
            break;
        case emailStatus.Values.Failed:
            date = email.updated_at ?? email.send_at ?? email.created_at;
            break;
        default:
            date = email.date ?? email.received_at ?? email.created_at;
    }

    return new Date(date).toLocaleString();
}

/**
 * Gets the email address of the email to be shown in the UI list view of emails
 * Returns what makes most sense in the context
 * e.g. if the email is sent, the email address that makes the most sense is the recipient
 * if the email is received, the email address that makes the most sense is the sender
 */
export function getEmailAddress(email: EmailRow) {
    switch (email.status) {
        case emailStatus.Values.Sent:
        case emailStatus.Values.Scheduled:
        case emailStatus.Values.Bounced:
        case emailStatus.Values.Failed:
            if (email.to_email?.length && email.to_email.length > 1) {
                return `${email.to_email[0]}, ${email.to_email[1]} ${email.to_email.length > 2 ? ",..." : ""}`;
            }

            return email.to_email?.[0];
        default:
            return email.from_email;
    }
}
