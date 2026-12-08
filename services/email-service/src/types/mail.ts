import { MailOptions } from "nodemailer/lib/json-transport";
import { EmailRow, MailboxRow } from "@reachpilot-ai/db";
import { Logger } from "winston";

// The id of the email in the database is added for linking
export type MailOptionsWithId = MailOptions & { id: string };

export type SendEmailViaSmtpOptions = {
    emails: EmailRow[];
    mailbox: MailboxRow;
    // If defined, the link tracking url will be added to the email
    linkTrackingUrl?: string;
    log?: Logger;
};

export type SendBulkEmailResult =
    | {
          status: "error";
          mailOptions: MailOptionsWithId;
          emailId: string;
          error: string;
      }
    | {
          status: "success";
          messageId: string;
          emailId: string;
          headers: Record<string, string>;
          source?: string;
      }
    | {
          status: "waiting_proxy";
          mailOptions: MailOptionsWithId;
          emailId: string;
      };
