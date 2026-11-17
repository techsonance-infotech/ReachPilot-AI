import config from "@/config";
import { FindymailWebhookResponse as FindymailSearchLinkedInResponse } from "@/services/findymail/types";
import log from "@/utils/log";
import axios from "axios";

const findymailClient = axios.create({
    baseURL: "https://app.findymail.com/api",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.findymail.API_KEY}`,
    },
});

export async function getContactEmail(linkedinUrl: string) {
    try {
        const response =
            await findymailClient.post<FindymailSearchLinkedInResponse>(
                "/search/linkedin",
                {
                    linkedin_url: linkedinUrl,
                },
            );

        return response.data;
    } catch (error) {
        log.error("Error getting contact email from Findymail", {
            error,
            linkedinUrl,
        });

        throw new Error("Error getting contact email from Findymail");
    }
}
