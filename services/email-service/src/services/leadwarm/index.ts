import config from "@/config";
import {
    AddEmailRequest,
    AddEmailResponse,
    GetAllEmailsResponse,
    GetEmailResponse,
    UpdateEmailRequest,
} from "@/services/leadwarm/types";
import { decrypt } from "@/utils/encrypt";
import log from "@/utils/log";
import { ApiError } from "@/utils/routes/ApiError";
import { mailboxProvider, MailboxRow } from "@reachpilot-ai/db";
import axios, { Axios, AxiosError } from "axios";

class LeadwarmClient {
    private axios: Axios;

    constructor(apiUrl: string | undefined, apiKey: string | undefined) {
        this.axios = new Axios({
            ...axios.defaults,
            baseURL: apiUrl,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
        });
    }

    getAllEmails() {
        return this.axios.get<GetAllEmailsResponse>("/emails");
    }

    getEmail(id: string) {
        return this.axios.get<GetEmailResponse>(`/emails/${id}`);
    }

    async addEmail(body: AddEmailRequest) {
        try {
            const response = await this.axios.post<AddEmailResponse>(
                "/emails",
                body,
            );
            return response;
        } catch (error) {
            if (error instanceof AxiosError) {
                throw new ApiError({
                    status: 500,
                    message: error.response?.data.error,
                });
            }

            throw new ApiError({
                status: 500,
                message: "An error with the warmup service has occurred",
            });
        }
    }

    updateEmail(id: string, body: Partial<UpdateEmailRequest>) {
        return this.axios.patch<void>(`/emails/${id}`, body);
    }

    deleteEmail(id: string) {
        return this.axios.delete<void>(`/emails/${id}`);
    }
}

export const LEADWARM_API_URL = "https://partners.leadwarm.ai/api/v1";
export const leadwarmClient = new LeadwarmClient(
    LEADWARM_API_URL,
    config.leadwarm.API_KEY,
);

/**
 * Transforms a database model of `mailbox` to the body of `POST /emails`
 * request for Leadwarm
 */
export const getLeadwarmEmailSettings = (
    mailbox: Pick<
        MailboxRow,
        | "provider"
        | "email"
        | "imap_host"
        | "imap_port"
        | "smtp_host"
        | "smtp_port"
        | "smtp_password"
        | "access_token"
    >,
): AddEmailRequest | { error: string } => {
    if (!mailbox.smtp_password) {
        log.warn({ message: "Missing password for mailbox", mailbox });

        return { error: "Missing password for mailbox" };
    }

    const isMailboxSupported = isMailboxSupportedForWarmup(mailbox);

    if (!isMailboxSupported) {
        return {
            error: "Warming up a mailbox connected with OAuth is not supported.",
        };
    }

    return {
        email: mailbox.email,
        pass: decrypt(mailbox.smtp_password),
        imap_domain: mailbox.imap_host,
        imap_port: mailbox.imap_port,
        imap_tls: true,
        smtp_domain: mailbox.smtp_host,
        smtp_port: mailbox.smtp_port,
        smtp_tls: mailbox.smtp_port === 465,
    };
};

function isMailboxSupportedForWarmup(mailbox: Pick<MailboxRow, "provider">) {
    return (
        mailbox.provider === mailboxProvider.Values.custom ||
        mailbox.provider === mailboxProvider.Values.gmail
    );
}
