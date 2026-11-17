import apiClient from "@/client/services/api";
import { SendTestEmailBody } from "@/common/models/api/emailTests";
import { useMutation } from "@tanstack/react-query";

type SendTestEmailResponse = {
    message: string;
    success: boolean;
};

export const useSendTestEmail = () => {
    return useMutation({
        mutationFn: (body: SendTestEmailBody) =>
            apiClient.post<SendTestEmailResponse>("/email-tests", body),
    });
};
