import formData from "form-data";
import Mailgun from "mailgun.js";
import nodemailer, { Transporter } from "nodemailer";
import config from "@/config";
import logger from "@/utils/log";

const mailgun = new Mailgun(formData);
const mailgunClient = mailgun.client({
    username: config.email.SERVER,
    key: config.email.API_KEY,
});

let testTransporter: Transporter | null = null;
let testAccount: { user: string; pass: string } | null = null;

async function getTestTransporter() {
    if (!testTransporter) {
        testAccount = await nodemailer.createTestAccount();
        testTransporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    }
    return testTransporter;
}

type SendEmailOptions = {
    bodyHtml: string;
    bodyText: string;
    subject: string;
    to: string[];
};

export async function sendEmail(options: SendEmailOptions, log = logger) {
    if (config.env.DEV) {
        const transporter = await getTestTransporter();
        const info = await transporter.sendMail({
            from: config.email.FROM,
            to: options.to,
            subject: options.subject,
            text: options.bodyText,
            html: options.bodyHtml,
        });

        log.info("Test email sent", {
            messageId: info.messageId,
            previewUrl: nodemailer.getTestMessageUrl(info),
        });
        return;
    }

    const results = await Promise.all(
        options.to.map((to) =>
            mailgunClient.messages.create(config.email.SERVER, {
                from: config.email.FROM,
                to: [to],
                subject: options.subject,
                html: options.bodyHtml,
                text: options.bodyText,
            }),
        ),
    );

    log.debug("Emails sent", { results });
}

export async function sendEmailsToAdmins(
    options: Omit<SendEmailOptions, "to">,
) {
    if (config.email.CONTACT_EMAILS.length === 0) {
        return;
    }

    return sendEmail({
        ...options,
        to: config.email.CONTACT_EMAILS,
    });
}
