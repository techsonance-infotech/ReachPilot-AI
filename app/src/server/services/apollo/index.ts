import log from "@/server/utils/log";
import config from "@/server/config";
import type {
    GetPersonDetailsResponse,
    SearchOrganizationResponse,
    SearchPeopleResponse,
} from "./types";
import type {
    EnrichedPerson,
    LeadSearchOptions,
    OrganizationsPage,
    PeoplePage,
} from "@/common/models/apollo";
import { splitIntoChunks } from "@/server/utils/array";
import {
    CampaignAccountFitAnalysis,
    campaignStatus,
    CampaignStatus,
    ContactInsert,
    ContactRow,
    ContactUpdate,
    thirdPartyServiceEndpoint,
} from "@reachpilot-ai/db";
import { insertContacts } from "@/server/components/contacts/database";
import { findApproximateTimezone } from "@/server/utils/timezone/search";
import { toName } from "@/common/utils/text/convert";
import { areLinkedInUrlsMatching as areLinkedInUrlsMatchingFunction } from "@/common/utils/string";
import dayjs from "@/common/utils/dayjs";
import { getEmployeeCountRange } from "@/server/components/campaigns/controller";
import pg from "@/server/services/db";
import axios, { AxiosError } from "axios";
import { insertCampaignsApolloUsage } from "@/server/components/third-party-service-usages/database";
import * as sqs from "@/server/services/sqs";
import { CreditType } from "../../../../../db/src/types/knex";
import { deductCredits } from "@/server/components/subscription-credits/credit-manager";

interface ApolloRequestOptions {
    url: (typeof apolloEndpoints)[keyof typeof apolloEndpoints];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: Record<string, any>;
}
export const apolloEndpoints = {
    bulkMatch: "POST https://api.apollo.io/api/v1/people/bulk_match",
    searchCompanies: "POST https://api.apollo.io/api/v1/mixed_companies/search",
    searchPeople: "POST https://api.apollo.io/api/v1/mixed_people/search",
};

async function request({
    url,
    data,
}: ApolloRequestOptions): Promise<unknown | null> {
    try {
        const [method, endpoint] = url.split(/\s+/);
        const response = await axios({
            method: method.toLowerCase(),
            url: endpoint,
            headers: {
                "Content-Type": "application/json",
                "Cache-Control": "no-cache",
                "X-Api-Key": config.apollo.API_KEY,
            },
            data,
        });

        const rateLimits = {
            daily: response.headers["x-24-hour-requests-left"],
            hourly: response.headers["x-hourly-requests-left"],
            minute: response.headers["x-minute-requests-left"],
        };

        log.debug("Apollo rate limits", {
            rateLimits,
        });

        return response.data;
    } catch (error) {
        log.error(`Error for route [${url}]: ${error}`, {
            error,
        });
        if (error instanceof AxiosError && error.response?.status === 429) {
            sqs.sendMessage({
                MessageBody: {
                    type: "ApolloRateLimitError",
                    data: {
                        secondsLeftUntilReset:
                            error.response?.headers["retry-after"],
                        usage: {
                            daily: error.response?.headers["x-24-hour-usage"],
                            hourly: error.response?.headers["x-hourly-usage"],
                            minute: error.response?.headers["x-minute-usage"],
                        },
                        timestamp: dayjs().toISOString(),
                    },
                },
                QueueUrl: config.aws.sqs.LISTENER_QUEUE,
            });
        } else {
            sqs.sendMessage({
                MessageBody: {
                    type: "ApolloGenericError",
                    data: {
                        apolloRequestBody: data,
                        axiosResponseBody: error,
                        message:
                            error instanceof AxiosError ||
                            error instanceof Error
                                ? error.message
                                : JSON.stringify(error),
                    },
                    timestamp: dayjs().toISOString(),
                },
                QueueUrl: config.aws.sqs.LISTENER_QUEUE,
            });
        }
        throw error;
    }
}

export interface GetPersonOptions {
    people: {
        id?: string;
        name?: string;
        email?: string;
        linkedin_url?: string;
        first_name?: string;
        last_name?: string;
        organization_name?: string;
    }[];
}

export async function getPersonDetails(
    _options: GetPersonOptions,
): Promise<EnrichedPerson[]> {
    log.info(
        "Apollo API disabled - returning empty results for getPersonDetails",
    );
    return [];
}

export interface SearchPeopleOptions {
    /**
     * An array of the person's title. Apollo will return results matching ANY of the titles passed in
     * @example ["sales director", "engineer manager"]
     */
    person_titles?: string[];

    /**
     * A string of words over which we want to filter the results
     * @example "Tim"
     */
    q_keywords?: string;

    /**
     * An array of string booleans defining whether we want models prospected by current team or not. "no" means to look in net new database only, "yes" means to see saved contacts only
     * @example ["no"]
     */
    prospected_by_current_team?: string[];

    /**
     * An array of strings denoting allowed locations of the person
     * @example ["California, US", "Minnesota, US"]
     */
    person_locations?: string[];

    /**
     * An array of strings denoting the seniorities or levels
     * @example ["senior", "manager"]
     */
    person_seniorities?: string[];

    /**
     * An array of strings to look for people having a set of email statuses
     * @example ["verified", "guessed", "unavailable", "bounced", "pending_manual_fulfillment"]
     */
    contact_email_status?: (
        | "verified"
        | "guessed"
        | "unavailable"
        | "bounced"
        | "pending_manual_fulfillment"
    )[];

    /**
     * An array of the company domains to search for, joined by the new line character.
     * @example "google.com\nfacebook.com"
     */
    q_organization_domains_list?: string[];

    /**
     * An array of strings denoting allowed locations of organization headquarters of the person
     * @example ["California, US", "Minnesota, US"]
     */
    organization_locations?: string[];

    /**
     * An array of organization ids obtained from companies-search
     * @example ["63ff0bc1ff57ba0001e7eXXX"]
     */
    organization_ids?: string[];

    /**
     * An array of intervals to include people belonging in an organization having number of employees in a range
     * @example ["1,10", "101,200" ]
     */
    organization_num_employees_ranges?: string[];

    /**
     * An integer that allows you to paginate through the results
     * @example 1
     */
    page?: number;

    /**
     * An integer to load per_page results on a page. Should be in inclusive range [1, 100]
     * @example 10
     */
    per_page?: number;
}

export async function searchPeople(
    _options: SearchPeopleOptions,
): Promise<PeoplePage> {
    log.info("Apollo API disabled - returning empty results for searchPeople");
    return {
        pagination: {
            page: 1,
            per_page: 0,
            total_entries: 0,
            total_pages: 0,
        },
        people: [],
    };
}

export type OrganizationSearchOptions = {
    /**
     * An array of strings representing the number range of employees working for the company.
     * Each range should be a string with the upper and lower numbers separated by a comma.
     * @example ["1,10", "250,500", "10000,20000"]
     */
    organization_num_employees_ranges?: string[];

    /**
     * An array of strings representing the location of the company headquarters.
     * @example ["texas", "tokyo", "spain"]
     */
    organization_locations?: string[];

    /**
     * An array of strings to exclude companies from search results based on the location of the company headquarters.
     * @example ["minnesota", "ireland", "seoul"]
     */
    organization_not_locations?: string[];

    /**
     * An array of strings to filter search results based on keywords associated with companies.
     * @example ["mining", "sales strategy", "consulting"]
     */
    q_organization_keyword_tags?: string[];

    /**
     * A string to filter search results to include a specific company name.
     * Partial matches are accepted.
     * @example "apollo" or "mining"
     */
    q_organization_name?: string;

    /**
     * An array of strings representing the Apollo IDs for the companies you want to include in your search results.
     * @example ["5e66b6381e05b4008c8331b8"]
     */
    organization_ids?: string[];

    /**
     * An integer representing the page number of the Apollo data that you want to retrieve.
     * @example 4
     */
    page?: number;

    /**
     * An integer representing the number of search results that should be returned for each page.
     * @example 10
     */
    per_page?: number;

    /**
     * Search for organizations based on their revenue.
     * Use this parameter to set the lower range of organization revenue. Use the revenue_range[max] parameter to set the upper range of revenue.
     * Do not enter currency symbols, commas, or decimal points in the figure.
     * @example { min: 1000000, max: 10000000 }
     */
    revenue_range?: {
        max?: number;
        min?: number;
    };
};

export async function searchOrganizations(
    _options: OrganizationSearchOptions,
): Promise<OrganizationsPage> {
    log.info(
        "Apollo API disabled - returning empty results for searchOrganizations",
    );
    return {
        pagination: {
            page: 1,
            per_page: 0,
            total_entries: 0,
            total_pages: 0,
        },
        organizations: [],
    };
}

/**
 * Finds contacts that are already enriched and saved to the database
 * Lookup based on account the name, email, linkedin_url, or apollo_id
 */
export async function getExistingContacts(
    newContacts: GetPersonOptions["people"],
): Promise<ContactRow[]> {
    try {
        const names = newContacts
            .map((c) => c.name)
            .filter((name): name is string => !!name);

        const emails = newContacts
            .map((c) => c.email)
            .filter((email): email is string => !!email);

        const linkedinUrls = newContacts
            .map((c) => c.linkedin_url)
            .filter((url): url is string => !!url);

        const ids = newContacts
            .map((c) => c.id)
            .filter((id): id is string => !!id);

        if (
            names.length === 0 &&
            emails.length === 0 &&
            linkedinUrls.length === 0 &&
            ids.length === 0
        ) {
            return [];
        }

        const query = pg("contacts")
            .select("*")
            .whereNotNull("enriched_at")
            .andWhere(function () {
                if (names.length > 0) {
                    this.orWhereIn("name", names);
                }

                if (emails.length > 0) {
                    this.orWhereIn("email", emails);
                }

                if (linkedinUrls.length > 0) {
                    this.orWhereIn("linkedin_url", linkedinUrls);
                }

                if (ids.length > 0) {
                    this.orWhereIn("apollo_id", ids);
                }
            })
            .where("source", "=", "apollo");

        const contacts = await query;

        return contacts as ContactRow[];
    } catch (error) {
        log.error({
            message: "Failed to fetch existing contacts for campaign",
            error,
            newContacts,
        });

        throw error;
    }
}

/**
 * Get contacts that are not in the database (both not in database and not enriched)
 * Searches using `email`, `linkedin_url`, and `apollo_id`
 */
export function filterExistingContacts(
    contacts: (GetPersonOptions["people"][number] & ContactUpdate)[],
    existingContacts: ContactRow[],
) {
    return contacts.filter(
        (contact) =>
            !existingContacts.some((ec) => {
                const isMatch =
                    contact.apollo_id === ec.apollo_id ||
                    contact.email === ec.email ||
                    contact.linkedin_url === ec.linkedin_url;
                if (!isMatch) {
                    return false;
                }

                return ec.enriched_at !== null;
            }),
    );
}

export type ApolloContactInsert = ContactInsert & {
    apollo_id: string;
};

export function transformApolloContactToContact(
    contact: Omit<EnrichedPerson, "email"> & {
        email?: string | null | undefined;
    },
): ApolloContactInsert {
    const timezone = findApproximateTimezone(
        [contact.country],
        [contact.state],
        [contact.city],
    );

    return {
        apollo_id: contact.id,
        apollo_organization_id: contact.organization_id || undefined,
        apollo_account_id: contact.account_id || undefined,
        email: contact.email || undefined,
        first_name: contact.first_name || undefined,
        last_name: contact.last_name || undefined,
        name: contact.name || undefined,
        linkedin_url: contact.linkedin_url || undefined,
        title: contact.title || undefined,
        email_status: contact.email_status || undefined,
        photo_url: contact.photo_url || undefined,
        twitter_url: contact.twitter_url || undefined,
        github_url: contact.github_url || undefined,
        facebook_url: contact.facebook_url || undefined,
        extrapolated_email_confidence:
            contact.extrapolated_email_confidence || undefined,
        headline: contact.headline || undefined,
        employment_history: contact.employment_history || undefined,
        organization: contact.organization || undefined,
        account: contact.account || undefined,
        departments: contact.departments || undefined,
        subdepartments: contact.subdepartments || undefined,
        functions: contact.functions || undefined,
        seniority: contact.seniority || undefined,
        state: contact.state || undefined,
        city: contact.city || undefined,
        country: contact.country || undefined,
        timezone,
        website_url:
            contact.organization?.website_url ||
            contact.employment_history?.[0]?.organization_name ||
            undefined,
        source: "apollo",
        company_name:
            contact.organization?.name ||
            contact.employment_history?.[0]?.organization_name ||
            undefined,
        source_id: contact.id || undefined,
    };
}

export async function getContactsWithDetails(
    newContacts: (GetPersonOptions["people"][number] & ContactUpdate)[],
    _campaignId: string,
) {
    log.info(
        "Apollo API disabled - returning existing contacts only for getContactsWithDetails",
    );
    const existingContacts = await getExistingContacts(newContacts);
    return existingContacts;
}

export function toApolloPeopleSearchOptions(
    leadSearchOptions: LeadSearchOptions,
): SearchPeopleOptions {
    return {
        person_titles:
            leadSearchOptions.jobTitles.length > 0
                ? leadSearchOptions.jobTitles
                : undefined,
        contact_email_status: ["verified"],
        person_locations:
            leadSearchOptions.personLocations &&
            leadSearchOptions.personLocations.length > 0
                ? leadSearchOptions.personLocations
                : undefined,
        organization_locations:
            leadSearchOptions.organizationLocations &&
            leadSearchOptions.organizationLocations.length > 0
                ? leadSearchOptions.organizationLocations
                : undefined,
        organization_num_employees_ranges: getEmployeeCountRange(
            leadSearchOptions.companySizes,
        ),
        person_seniorities:
            leadSearchOptions.seniorities &&
            leadSearchOptions.seniorities.length > 0
                ? leadSearchOptions.seniorities
                : undefined,
        q_organization_domains_list:
            leadSearchOptions.companyDomains &&
            leadSearchOptions.companyDomains.length > 0
                ? leadSearchOptions.companyDomains.slice(0, 1000) // Apollo's 1000 domain limit
                : undefined,
        q_keywords:
            leadSearchOptions.keywords && leadSearchOptions.keywords.length > 0
                ? leadSearchOptions.keywords
                : undefined,
        per_page: leadSearchOptions.limit ?? 10,
    };
}

export function toApolloOrganizationSearchOptions(
    leadSearchOptions: Partial<CampaignAccountFitAnalysis["company_profile"]>,
    status: CampaignStatus,
): OrganizationSearchOptions {
    return {
        organization_locations:
            leadSearchOptions.locations &&
            leadSearchOptions.locations.length > 0
                ? leadSearchOptions.locations
                : undefined,
        organization_num_employees_ranges: getEmployeeCountRange(
            leadSearchOptions.sizes,
        ),
        q_organization_keyword_tags:
            leadSearchOptions.industries &&
            leadSearchOptions.industries.length > 0
                ? leadSearchOptions.industries
                : undefined,
        revenue_range: leadSearchOptions.revenueRange,
        per_page:
            status === campaignStatus.Values.Draft
                ? leadSearchOptions.per_page
                : 100,
    };
}

export async function getContactByApolloId(apolloId: string) {
    const query = await pg("contacts")
        .select("*")
        .where("apollo_id", "=", apolloId)
        .limit(1);
    return query[0] as ContactRow | undefined;
}

export async function getContactById(id: string) {
    const query = await pg("contacts")
        .select("*")
        .where("id", "=", id)
        .limit(1);
    return query[0] as ContactRow | undefined;
}
