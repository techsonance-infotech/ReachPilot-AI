import { CompanySizes } from "@reachpilot-ai/db";
import { ApolloPeopleSearchOptions } from "./types";

export function toApolloPeopleSearchOptions(
    options: {
        jobTitles: string[];
        companySizes?: CompanySizes[];
        personLocations?: string[];
        includeSimilarTitles?: boolean;
        jobSeniorities?: string[];
        per_page?: number;
    },
    campaign?: {
        accountFitAnalysis?: unknown;
        accountSearchEnabled?: boolean;
    },
): ApolloPeopleSearchOptions {
    // People search defaults
    const peopleSearch: ApolloPeopleSearchOptions = {
        person_titles: options.jobTitles,
        similar_companies: true,
        include_similar_titles: options.includeSimilarTitles ?? true,
        per_page: options.per_page ?? 100, // Default to 100 instead of 10
    };

    // Add person locations if provided
    if (options.personLocations && options.personLocations.length > 0) {
        peopleSearch.person_locations = options.personLocations;
    }

    // Add company sizes if provided
    if (options.companySizes && options.companySizes.length > 0) {
        peopleSearch.company_sizes = options.companySizes;
    }

    // Add job seniorities if provided
    if (options.jobSeniorities && options.jobSeniorities.length > 0) {
        peopleSearch.person_seniorities = options.jobSeniorities;
    }

    // If account fit analysis should be used
    if (
        campaign?.accountFitAnalysis &&
        campaign.accountSearchEnabled === true
    ) {
        // If using account fit from previous step
        const accountFitAnalysis = campaign.accountFitAnalysis as {
            domains?: string[];
        };

        if (
            accountFitAnalysis.domains &&
            accountFitAnalysis.domains.length > 0
        ) {
            peopleSearch.q_organization_domains_list =
                accountFitAnalysis.domains.slice(0, 1000); // Apollo's 1000 domain limit
        }
    }

    return peopleSearch;
}
