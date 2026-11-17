import type { Pagination } from "@/common/models/common";
import type {
    EnrichedPerson,
    Organization,
    Person,
} from "@/common/models/apollo";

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
    people: Person[];
    contacts: Person[];
}

export interface GetPersonDetailsResponse {
    status: string;
    error_code: string | null;
    error_message: string | null;
    total_requested_enrichments: number;
    unique_enriched_records: number;
    missing_records: number;
    credits_consumed: number;
    matches: EnrichedPerson[];
}

export type SearchOrganizationResponse = {
    pagination: Pagination;
    organizations: Organization[];
};
