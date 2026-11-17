import formData from "form-data";
import Mailgun, { MailgunMessageContent, MailgunMessageData } from "mailgun.js";
import config from "@/server/config";

const mailgun = new Mailgun(formData);

type SendEmailOptions = {
    to: string;
    cc?: string[];
    subject: string;
    replyTo?: string;
} & MailgunMessageContent;

export const sendEmail = async ({
    to,
    subject,
    replyTo,
    cc,
    ...content
}: SendEmailOptions) => {
    const mg = mailgun.client({
        username: config.mailgun.EMAIL_SERVER,
        key: config.mailgun.API_KEY,
    });

    const data: MailgunMessageData = {
        from: config.mailgun.CONTACT_EMAIL,
        to: [to],
        subject,
        ...(replyTo && { "h:Reply-To": replyTo }),
        ...(cc && { cc }),
        ...content,
    };

    return mg.messages.create(config.mailgun.EMAIL_SERVER, data);
};
