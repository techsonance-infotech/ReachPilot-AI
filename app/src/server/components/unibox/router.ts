import { route } from "@/server/utils/routes";
import * as db from "./database";
import { emailSentStatusParam } from "@/common/models/api/emails/relationships";

export const email = {
    GET: route<never, "id">({ auth: "required" }, async ({ params }) => {
        return db.getEmailThread(params.id);
    }),
};

export const sentEmails = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace }, { nextUrl }) => {
            const searchParams = nextUrl.searchParams;
            const sentiments = searchParams.getAll("sentiments[]");
            const parsed = emailSentStatusParam.safeParse({
                status: searchParams.get("status"),
                sentiments: sentiments.length > 0 ? sentiments : undefined,
                page: searchParams.get("page"),
                page_size: searchParams.get("page_size"),
                sent_from: searchParams.get("sent_from") || undefined,
                sent_to: searchParams.get("sent_to") || undefined,
                received_from: searchParams.get("received_from") || undefined,
                received_to: searchParams.get("received_to") || undefined,
                search: searchParams.get("search") || undefined,
            });

            if (parsed.error) {
                throw parsed.error;
            }
            return db.getAllEmails(workspace.id, parsed.data);
        },
    ),
};

export const campaginEmails = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl }) => {
            const { id: campaignId } = params;
            const searchParams = nextUrl.searchParams;

            const sentiments = searchParams.getAll("sentiments[]");
            const promptId = searchParams.get("prompt_id");
            const sequence = searchParams.get("sequence");
            const parsed = emailSentStatusParam.safeParse({
                status: searchParams.get("status"),
                sentiments: sentiments.length > 0 ? sentiments : undefined,
                page: searchParams.get("page"),
                page_size: searchParams.get("page_size"),
                prompt_id: promptId || undefined, // Convert null to undefined for optional field
                sequence: sequence || undefined,
                sent_from: searchParams.get("sent_from") || undefined,
                sent_to: searchParams.get("sent_to") || undefined,
                received_from: searchParams.get("received_from") || undefined,
                received_to: searchParams.get("received_to") || undefined,
                search: searchParams.get("search") || undefined,
            });

            if (parsed.error) {
                throw parsed.error;
            }

            return db.getAllCampaignEmails(
                workspace.id,
                campaignId,
                parsed.data,
            );
        },
    ),
};

export const mailboxEmails = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl }) => {
            const searchParams = nextUrl.searchParams;

            const sentiments = searchParams.getAll("sentiments[]");
            const parsed = emailSentStatusParam.safeParse({
                status: searchParams.get("status"),
                sentiments: sentiments.length > 0 ? sentiments : undefined,
                page: searchParams.get("page"),
                page_size: searchParams.get("page_size"),
                sent_from: searchParams.get("sent_from") || undefined,
                sent_to: searchParams.get("sent_to") || undefined,
                received_from: searchParams.get("received_from") || undefined,
                received_to: searchParams.get("received_to") || undefined,
                search: searchParams.get("search") || undefined,
            });
            if (parsed.error) {
                throw parsed.error;
            }
            const { id: mailboxId } = params;

            return db.getAllMailboxEmails(workspace.id, mailboxId, parsed.data);
        },
    ),
};

export const getEmailOfAllCampaigns = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace }, { nextUrl }) => {
            const searchParams = nextUrl.searchParams;

            const sentiments = searchParams.getAll("sentiments[]");
            const parsed = emailSentStatusParam.safeParse({
                status: searchParams.get("status"),
                sentiments: sentiments.length > 0 ? sentiments : undefined,
                page: searchParams.get("page"),
                page_size: searchParams.get("page_size"),
                sent_from: searchParams.get("sent_from") || undefined,
                sent_to: searchParams.get("sent_to") || undefined,
                received_from: searchParams.get("received_from") || undefined,
                received_to: searchParams.get("received_to") || undefined,
                search: searchParams.get("search") || undefined,
            });

            if (parsed.error) {
                throw parsed.error;
            }

            return db.getEmailOfAllCampaigns(workspace.id, parsed.data);
        },
    ),
};
