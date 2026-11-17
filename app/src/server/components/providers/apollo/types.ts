export type ApolloPeopleSearchOptions = {
    person_titles: string[];
    similar_companies?: boolean;
    q_organization_domains_list?: string[];
    company_sizes?: string[];
    per_page?: number;
    page?: number;
    person_locations?: string[];
    similar_keywords?: boolean;
    person_seniorities?: string[];
    include_similar_titles?: boolean;
};
