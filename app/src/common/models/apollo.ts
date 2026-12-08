import { z } from "zod";
import { pagination } from "./common";
import { companySizes } from "@reachpilot-ai/db";

export const leadSearchOptions = z.object({
    jobTitles: z.array(z.string()),
    companySizes: z.array(companySizes).nullish(),
    personLocations: z.array(z.string()).nullish(),
    organizationLocations: z.array(z.string()).nullish(),
    companyDomains: z.array(z.string()).nullish(),
    seniorities: z.array(z.string()).nullish(),
    keywords: z.string().nullish(),
    limit: z.number().max(100).optional(),
});
export type LeadSearchOptions = z.infer<typeof leadSearchOptions>;

export const person = z.object({
    id: z.string(),
    first_name: z.string().nullish(),
    last_name: z.string().nullish(),
    name: z.string().nullish(),
    linkedin_url: z.string().nullish(),
    title: z.string().nullish(),
    email_status: z
        .enum([
            "verified",
            "guessed",
            "unavailable",
            "bounced",
            "pending_manual_fulfillment",
            "extrapolated",
        ])
        .nullish(),
    photo_url: z.string().nullish(),
    twitter_url: z.string().nullish(),
    github_url: z.string().nullish(),
    facebook_url: z.string().nullish(),
    extrapolated_email_confidence: z.number().nullish(),
    headline: z.string().nullish(),
    email: z.string().nullish(),
    employment_history: z
        .array(
            z.object({
                _id: z.string().nullish(),
                created_at: z.string().nullish(),
                current: z.boolean().nullish(),
                degree: z.string().nullish(),
                description: z.string().nullish(),
                emails: z.string().nullish(),
                end_date: z.string().nullish(),
                grade_level: z.string().nullish(),
                kind: z.string().nullish(),
                major: z.string().nullish(),
                organization_id: z.string().nullish(),
                organization_name: z.string().nullish(),
                raw_address: z.string().nullish(),
                start_date: z.string().nullish(),
                title: z.string().nullish(),
                updated_at: z.string().nullish(),
                id: z.string().nullish(),
                key: z.string().nullish(),
            }),
        )
        .nullish(),
    state: z.string().nullish(),
    city: z.string().nullish(),
    country: z.string().nullish(),
    organization_id: z.string().nullish(),
    organization: z
        .object({
            id: z.string().nullish(),
            name: z.string().nullish(),
            website_url: z.string().nullish(),
            blog_url: z.string().nullish(),
            angellist_url: z.string().nullish(),
            linkedin_url: z.string().nullish(),
            twitter_url: z.string().nullish(),
            facebook_url: z.string().nullish(),
            primary_phone: z
                .object({
                    number: z.string().nullish(),
                    source: z.string().nullish(),
                })
                .nullish(),
            languages: z.array(z.string()).nullish(),
            alexa_ranking: z.number().nullish(),
            phone: z.string().nullish(),
            linkedin_uid: z.string().nullish(),
            founded_year: z.number().nullish(),
            publicly_traded_symbol: z.string().nullish(),
            publicly_traded_exchange: z.string().nullish(),
            logo_url: z.string().nullish(),
            crunchbase_url: z.string().nullish(),
            primary_domain: z.string().nullish(),
            persona_counts: z.any(),
        })
        .nullish(),
    account_id: z.string().nullish(),
    account: z
        .object({
            id: z.string().nullish(),
            name: z.string().nullish(),
            website_url: z.string().nullish(),
            blog_url: z.string().nullish(),
            angellist_url: z.string().nullish(),
            linkedin_url: z.string().nullish(),
            twitter_url: z.string().nullish(),
            facebook_url: z.string().nullish(),
            primary_phone: z
                .object({
                    number: z.string().nullish(),
                    source: z.string().nullish(),
                })
                .nullish(),
            languages: z.array(z.string()).nullish(),
            alexa_ranking: z.number().nullish(),
            phone: z.string().nullish(),
            linkedin_uid: z.string().nullish(),
            founded_year: z.number().nullish(),
            publicly_traded_symbol: z.string().nullish(),
            publicly_traded_exchange: z.string().nullish(),
            logo_url: z.string().nullish(),
            crunchbase_url: z.string().nullish(),
            primary_domain: z.string().nullish(),
            persona_counts: z.any(),
            domain: z.string().nullish(),
            team_id: z.string().nullish(),
            organization_id: z.string().nullish(),
            account_stage_id: z.string().nullish(),
            source: z.string().nullish(),
            original_source: z.string().nullish(),
            owner_id: z.string().nullish().nullish(),
            created_at: z.string().nullish(),
            phone_status: z.string().nullish(),
            test_predictive_score: z.string().nullish(),
            hubspot_id: z.string().nullish(),
            salesforce_id: z.string().nullish(),
            crm_owner_id: z.string().nullish(),
            parent_account_id: z.string().nullish(),
            sanitized_phone: z.string().nullish(),
            account_playbook_statuses: z.array(z.any()).nullish(),
            existence_level: z.string().nullish(),
            label_ids: z.array(z.any()).nullish(),
            typed_custom_fields: z.any(),
            modality: z.string().nullish(),
            hubspot_record_url: z.string().nullish(),
            salesloft_id: z.string().nullish(),
            salesloft_url: z.string().nullish(),
        })
        .nullish(),
    is_likely_to_engage: z.boolean().nullish(),
    phone_numbers: z.array(z.any()).nullish(),
    intent_strength: z.unknown().nullish(),
    show_intent: z.boolean().nullish(),
    revealed_for_current_team: z.boolean().nullish(),
    departments: z.array(z.string()).nullish(),
    subdepartments: z.array(z.string()).nullish(),
    functions: z.array(z.string()).nullish(),
    seniority: z.string().nullish(),
});

export type Person = z.infer<typeof person>;

const enrichedPerson = person.extend({
    email: z.string().describe("The email address of the person"),
});

export type EnrichedPerson = z.infer<typeof enrichedPerson>;

export const peoplePage = z.object({
    pagination: pagination.describe("Pagination information"),
    people: z.array(person).describe("A list of people"),
});

export type PeoplePage = z.infer<typeof peoplePage>;

export const organization = z.object({
    id: z.string(),
    name: z.string(),
    website_url: z.string().nullish(),
    blog_url: z.string().nullish(),
    angellist_url: z.string().nullish(),
    linkedin_url: z.string().nullish(),
    twitter_url: z.string().nullish(),
    facebook_url: z.string().nullish(),
    primary_phone: z
        .object({
            number: z.string().nullish(),
            source: z.string().nullish(),
            sanitized_number: z.string().nullish(),
        })
        .nullish(),
    languages: z.array(z.string()).nullish(),
    alexa_ranking: z.number().nullish(),
    phone: z.string().nullish(),
    linkedin_uid: z.string().nullish(),
    founded_year: z.number().nullish(),
    publicly_traded_symbol: z.string().nullish(),
    publicly_traded_exchange: z.string().nullish(),
    logo_url: z.string().nullish(),
    crunchbase_url: z.string().nullish(),
    primary_domain: z.string().nullish(),
    sanitized_phone: z.string().nullish(),
    owned_by_organization_id: z.string().nullish(),
    intent_strength: z.number().nullish(),
    show_intent: z.boolean().nullish(),
    has_intent_signal_account: z.boolean().nullish(),
    intent_signal_account: z.any().nullish(),
});
export type Organization = z.infer<typeof organization>;

export const organizationsPage = z.object({
    pagination: pagination.describe("Pagination information"),
    organizations: z.array(organization).describe("A list of organizations"),
});
export type OrganizationsPage = z.infer<typeof organizationsPage>;
