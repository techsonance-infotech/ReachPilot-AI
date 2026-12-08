import { z } from "zod";
import { route } from "@/server/utils/routes";
import { sendEmail } from "@/server/services/mailgun";
import log from "@/server/utils/log";

const contactSalesBody = z.object({
    name: z.string().trim().min(1, "Name is required"),
    companyName: z.string().trim().min(1, "Company name is required"),
    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
    message: z.string().trim().min(1, "Message is required"),
});

export const POST = route(
    {
        auth: "optional",
        body: contactSalesBody,
    },
    async function ({ body: { name, companyName, email, message } }) {
        try {
            const subject = `Sales Request: ${name} from ${companyName}`;

            const textBody = `
New sales inquiry received:

Name: ${name}
Company: ${companyName}
Email: ${email}

Message:
${message}

---
This inquiry was submitted through the contact sales form.
      `.trim();

            const htmlBody = `
<h3>New Sales Inquiry Received</h3>

<p><strong>Name:</strong> ${name}</p>
<p><strong>Company:</strong> ${companyName}</p>
<p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>

<p><strong>Message:</strong></p>
<blockquote style="border-left: 3px solid #ccc; margin: 10px 0; padding: 10px; white-space: pre-wrap;">
${message}
</blockquote>

<hr>
<p><em>This inquiry was submitted through the contact sales form.</em></p>
      `.trim();

            await sendEmail({
                to: "antonio@reachpilot.ai, raja@reachpilot.ai",
                subject,
                text: textBody,
                html: htmlBody,
                replyTo: email,
            });

            log.info("Contact sales email sent", {
                name,
                companyName,
                email,
                subject,
            });

            return {
                success: true,
                message: "Your inquiry has been sent successfully",
            };
        } catch (error) {
            log.error("Failed to send contact sales email", {
                error: error instanceof Error ? error.message : error,
                name,
                companyName,
                email,
            });

            throw new Error(
                "Failed to send your inquiry. Please try again later.",
            );
        }
    },
);
