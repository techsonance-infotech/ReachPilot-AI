import { z } from "zod";

export type Provider =
    | "gmail"
    | "outlook_api"
    | "yahoo"
    | "icloud"
    | "aol"
    | "zoho"
    | "gmx"
    | "alibaba"
    | "custom";

export type AddEmailRequest = {
    email: string;
    pass: string;
    smtp_domain: string;
    smtp_port: number;
    smtp_tls: boolean;
    imap_domain: string;
    imap_port: number;
    imap_tls: boolean;
};

export type AddEmailResponse = {
    id: string;
};

export type UpdateEmailRequest = {
    pass: string;
    sending_limit: number;
    sending_increase: number;
    sending_active: boolean;
    current_sending_amount?: number;
    target_continent:
        | "all"
        | "Worldwide"
        | "Europe"
        | "Asia"
        | "North America"
        | "South America"
        | "Africa"
        | "Australia";
    target_niche:
        | "E-commerce"
        | "Marketing Agency"
        | "Freelancer"
        | "Software (SaaS)"
        | "Blogger / Content Creator"
        | "Real Estate"
        | "Event Organization"
        | "Nonprofit Organization"
        | "Travel Agency"
        | "Fitness / Wellness Coach"
        | "Financial Advisor/Planner"
        | "Legal Service/Law Firm";
};

export const leadwarmEmail = z.object({
    id: z.string(),
    email: z.string(),
    sending_limit: z.number(),
    sending_increase: z.number(),
    current_sending_amount: z.number(),
    sending_active: z.boolean(),
    target_continent: z.string(),
    target_niche: z.string(),
    last_email_sent: z.string().date(),
    score: z.number(),
    emails_sent: z.number(),
    emails_saved: z.number(),
    smtp_domain: z.string(),
    smtp_port: z.number(),
    smtp_tls: z.boolean(),
    imap_domain: z.string(),
    imap_port: z.number(),
    imap_tls: z.boolean(),
});

export type LeadwarmEmail = z.infer<typeof leadwarmEmail>;

export type GetEmailResponse = LeadwarmEmail;

export type GetAllEmailsResponse = { data: LeadwarmEmail[] };
