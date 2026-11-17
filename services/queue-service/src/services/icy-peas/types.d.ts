export type IcyPeasTask =
    | "domain-search"
    | "email-search"
    | "email-verification";

export interface IcyPeasBulkSearchCustom {
    webhookUrlItem?: string;
    webhookUrlBulkDone?: string;
    externalIds?: string[];
    includeResultsInWebhook?: boolean;
}

export interface IcyPeasBulkSearchRequest {
    task: IcyPeasTask;
    name: string;
    data: string[][];
    custom?: IcyPeasBulkSearchCustom;
}

export interface IcyPeasBulkSearchResponse {
    success: boolean;
    status: "in_progress" | "done" | "error" | string;
    file: string;
}

export interface IcyPeasEmail {
    email: string;
    certainty: string;
    mxRecords: string[];
    mxProvider: string;
}

export interface IcyPeasSearchItemResults {
    firstname?: string;
    lastname?: string;
    gender?: string;
    fullname?: string;
    emails: IcyPeasEmail[];
    phones: string[];
    saasServices: string[];
}

export interface IcyPeasSearchItem {
    name: string;
    user: string;
    file: string;
    results: IcyPeasSearchItemResults;
    order: number;
    status: string;
    userData: {
        webhookUrl: string;
        externalId: string;
    };
    system: {
        createdAt: string;
        modifiedAt: string;
    };
    _id: string;
}

export interface IcyPeasFetchResultsRequest {
    mode: "bulk" | "single";
    file?: string;
    id?: string;
    limit?: number;
    next?: boolean;
    sorts?: [number, string][];
    type?: string;
}

export interface IcyPeasFetchResultsResponse {
    success: boolean;
    items: IcyPeasSearchItem[];
    sorts: [number, string][];
    total: number;
}
