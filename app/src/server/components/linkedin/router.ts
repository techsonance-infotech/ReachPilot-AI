import { route } from "@/server/utils/routes";
import * as db from "./database";
import { linkedinAccountInsert, linkedinAccountRow } from "@reachpilot-ai/db";
import { assertCanCreateLinkedInSeat } from "@/server/components/subscription-usage/database";
import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { deductCredits } from "../subscription-credits/credit-manager";
import { CreditType } from "../../../../../db/src/types/knex";

export const GET = route(
    {
        auth: "required",
    },
    async function ({ workspace }) {
        const linkedinAccounts = await db.getAllLinkedinAccounts(workspace.id);

        return linkedinAccounts;
    },
);

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: linkedinAccountInsert,
        response: linkedinAccountRow,
    },
    async function ({ body, workspace }) {
        // Check LinkedIn seat credits before creating account
        const subscription = await getActiveSubscriptionForWorkspace(workspace);
        await assertCanCreateLinkedInSeat(subscription);

        const linkedinAccount = await db.createLinkedinAccount({
            ...body,
            workspace_id: workspace.id,
        });

        // Deduct LinkedIn seat credits after successful creation
        await deductCredits({
            creditType: CreditType.LinkedinSeats,
            amount: 1,
            description: "LinkedIn seat creation",
        });

        return linkedinAccount;
    },
);

export const DELETE = route<never, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async function ({ workspace, params }) {
        const { id: linkedinAccountId } = params;
        return db.deleteLinkedinAccount(workspace.id, linkedinAccountId);
    },
);

export const checkAccountAssociations = {
    GET: route<never, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
        },
        async function ({ workspace, params }) {
            const { id: linkedinAccountId } = params;
            return db.getAccountAssociations(workspace.id, linkedinAccountId);
        },
    ),
};

export const disassociateLinkedInAccount = route<never, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async function ({ workspace, params }) {
        const { id: linkedinAccountId } = params;
        return db.deleteLinkedinAccountAutomated(
            workspace.id,
            linkedinAccountId,
        );
    },
);
