import apiClient from "./index";

export interface ContactSalesRequest {
    name: string;
    companyName: string;
    email: string;
    message: string;
}

export interface ContactSalesResponse {
    success: boolean;
    message: string;
}

export const submitContactSalesInquiry = async (
    data: ContactSalesRequest,
): Promise<ContactSalesResponse> => {
    const response = await apiClient.post<
        ContactSalesResponse,
        ContactSalesRequest
    >("/contact-sales", data);

    // Mark as contacted in localStorage on successful submission
    if (response.success) {
        localStorage.setItem("hasContactedSales", "true");
    }

    return response;
};

export const hasContactedSales = (): boolean => {
    if (typeof window === "undefined") {
        return false;
    }
    return localStorage.getItem("hasContactedSales") === "true";
};
