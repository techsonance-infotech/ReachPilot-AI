import { FormikProps } from "formik";
import { emailPsychology } from "@reachpilot-ai/db";
import { z } from "zod";
import { urlRegex } from "@/common/utils/assert";

export interface LinkedInAccount {
    id: string;
    email: string;
    photo_url?: string;
    name?: string;
    linkedin_seller_personas?: Array<{ seller_persona_id: string }>;
}

export const personaFormValues = z.object({
    name: z.string().trim().min(1, "Required"),
    title: z.string().trim().min(1, "Required"),
    company_name: z.string().trim().min(1, "Required"),
    company_url: z.string().trim().min(1, "Required").regex(urlRegex, {
        message:
            "Please enter a valid company URL or domain name (e.g., https://example.com or www.example.com)",
    }),
    company_phone_number: z.string().optional(),
    meeting_url: z.string().optional(),
    owner_email: z.string().min(1, "Required").email(),
    linkedin_url: z.string().trim().min(1, "Required").regex(urlRegex, {
        message:
            "Please enter a valid LinkedIn URL (e.g., https://www.linkedin.com/in/username or linkedin.com/in/username)",
    }),
    product_description: z.string().optional(),
    tone: z.string().optional(),
    responsibilities: z.string().optional(),
    goals: z.string().optional(),
    error: z.string().optional(),
    signature_html: z.string().optional(),
    photo_url: z.string().nullable().optional(),
    email_psychology: z.array(emailPsychology).optional(),
    mailboxes: z.array(z.string()),
    linkedin_account: z.array(z.string()).optional(),
});

export type PersonaFormValues = z.infer<typeof personaFormValues>;

export type PersonaFormikProps = FormikProps<PersonaFormValues>;
