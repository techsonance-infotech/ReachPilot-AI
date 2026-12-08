import {
    insertApolloContacts,
    upsertContacts,
} from "@/components/launcher/database";
import { transformApolloContactsToContacts } from "@/components/launcher/modeler";
import {
    checkBundleBalance,
    getActiveSubscriptionForWorkspace,
    getLeadSearchCreditsLeft,
} from "@/components/subscriptions/controller";
import { insertCampaignsApolloUsage } from "@/components/subscriptions/database";
import config from "@/config";
import {
    EnrichedPerson,
    Organization,
    OrganizationsPage,
    PeoplePage,
    Person,
} from "@/models/apollo";
import { Pagination } from "@/models/common";
import { splitIntoChunks } from "@/utils/array";
import log from "@/utils/log";
import { ContactRow, thirdPartyServiceEndpoint } from "@reachpilot-ai/db";
import { AxiosError } from "axios";
import { sqs } from "@/services/sqs";
import dayjs from "@/utils/dayjs";
import { deductCredits } from "@/components/subscriptions/credit-manager";
import { CreditType } from "../../../../../db/src/types/knex";

export interface Breadcrumb {
    label: string;
    signal_field_name: string;
    value: string | string[];
    display_name: string;
}

export interface SearchPeopleResponse {
    breadcrumbs: Breadcrumb[];
    partial_results_only: boolean;
    disable_eu_prospecting: boolean;
    partial_results_limit: number;
    pagination: Pagination;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    contacts: any[];
    people: Person[];
}

export type SearchOrganizationResponse = {
    pagination: Pagination;
    organizations: Organization[];
};

export interface GetPersonDetailsResponse {
    status: string;
    error_code: string | null;
    error_message: string | null;
    total_requested_enrichments: number;
    unique_enriched_records: number;
    missing_records: number;
    credits_consumed: number;
    matches: (EnrichedPerson | null)[];
}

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
        const response = await fetch(endpoint, {
            method,
            headers: {
                "Content-Type": "application/json",
                "Cache-Control": "no-cache",
                "X-Api-Key": config.apollo.API_KEY,
            },
            body: data ? JSON.stringify(data) : undefined,
        });

        const rateLimits = {
            daily: response.headers.get("x-24-hour-requests-left"),
            hourly: response.headers.get("x-hourly-requests-left"),
            minute: response.headers.get("x-minute-requests-left"),
        };

        log.debug("Apollo rate limits", {
            rateLimits,
        });

        if (!response.ok) {
            if (response.status !== 429) {
                log.error(
                    `Apollo request failed with status ${response.status}: ${await response.text()}`,
                );

                throw new Error("An unknown error has occurred");
            }

            if (rateLimits.hourly === "0") {
                log.info({
                    message: "Rate limit exceeded, retrying in 1 hour",
                    hourlyUsage: response.headers.get("x-hourly-usage"),
                    url,
                    data,
                });
                await new Promise((resolve) =>
                    setTimeout(resolve, 60 * 60 * 1000),
                );
            } else {
                log.info({
                    message: "Rate limit exceeded, retrying in 1 minute",
                    minuteUsage: response.headers.get("x-minute-usage"),
                    url,
                    data,
                });
                await new Promise((resolve) =>
                    setTimeout(resolve, 1 * 60 * 1000),
                );
            }

            return request({
                url,
                data,
            });
        }

        return response.json();
    } catch (error) {
        if (error instanceof AxiosError && error.response?.status === 429) {
            sqs.sendMessage(config.common.AWS_LISTENER_QUEUE, {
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
            });
        } else {
            sqs.sendMessage(config.common.AWS_LISTENER_QUEUE, {
                MessageBody: {
                    type: "ApolloGenericError",
                    data: {
                        apolloRequestBody: data,
                        axiosResponseBody: error,
                        message:
                            error instanceof Error ||
                            error instanceof AxiosError
                                ? error.message
                                : String(error),
                    },
                    timestamp: dayjs().toISOString(),
                },
            });
        }
        log.error(`Error for route [${url}]: ${error}`, {
            error,
        });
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
     * An array of the company domains to search for.
     * @example ["google.com", "facebook.com"]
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

export interface SearchPeopleExtendedOptions {
    searchOptions: SearchPeopleOptions;
    ignoreContacts: { linkedin_url: string | null; id: string }[];
    total: number;
    fetchAmount?: number;
    allContacts?: ContactRow[];
    totalContactsQueried?: number;
    campaignId: string;
    workspaceId: string;
}

function filterExistingContacts(
    people: ContactRow[],
    existingContacts: { linkedin_url: string | null; id: string }[],
): ContactRow[] {
    const existingLinkedInUrls = new Set(
        existingContacts.map((c) => c.linkedin_url),
    );

    return people.filter((p) => !existingLinkedInUrls.has(p.linkedin_url));
}

export async function searchApolloContacts(
    _options: SearchPeopleExtendedOptions,
): Promise<ContactRow[]> {
    log.info(
        "Apollo API disabled - returning empty results for searchApolloContacts",
    );
    return [];
}

export function getEmployeeCountRange(
    companySizes: string[] | null | undefined,
) {
    if (!companySizes || companySizes.length === 0) {
        return undefined;
    }

    return companySizes.map((size) => {
        if (size === "5000+") {
            return "5000,1000000000";
        }

        return size.replaceAll("-", ",");
    });
}
