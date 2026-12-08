import { linkedinAccountRow, mailboxRow, sellerPersonaRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const sellerPersonaRowWithMailboxes = sellerPersonaRow.extend({
    mailboxes: z.array(mailboxRow),
    linkedin_accounts: z
        .array(
            linkedinAccountRow.partial({
                id: true,
                linkedin_seller_personas: true,
            }),
        )
        .optional(),
});
export type SellerPersonaRowWithMailboxes = z.infer<
    typeof sellerPersonaRowWithMailboxes
>;
