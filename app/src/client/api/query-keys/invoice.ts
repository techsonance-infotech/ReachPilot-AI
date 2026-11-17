import apiClient from "@/client/services/api";

export interface Invoice {
    id: string;
    number?: string;
    date: string;
    amount: number;
    status: string;
    pdf: string | null;
}

interface InvoicesResponse {
    invoices: Invoice[];
    hasMore: boolean;
}

export interface InvoiceParams {
    limit?: number;
    starting_after?: string;
    dateRange?: string;
}

export const fetchInvoices = async (
    params: InvoiceParams = {},
): Promise<InvoicesResponse> => {
    const queryParams = new URLSearchParams();

    if (params.limit) {
        queryParams.append("limit", params.limit.toString());
    }

    if (params.starting_after) {
        queryParams.append("starting_after", params.starting_after);
    }

    if (params.dateRange && params.dateRange !== "all_time") {
        queryParams.append("dateRange", params.dateRange);
    }

    const queryString = queryParams.toString();
    const url = `/invoices${queryString ? `?${queryString}` : ""}`;

    return await apiClient.get<InvoicesResponse>(url);
};

export const invoiceKeys = {
    all: ["invoices"] as const,
    lists: () => [...invoiceKeys.all, "list"] as const,
    list: (params: InvoiceParams) => [...invoiceKeys.lists(), params] as const,
    details: (id: string) => [...invoiceKeys.all, "detail", id] as const,
};
