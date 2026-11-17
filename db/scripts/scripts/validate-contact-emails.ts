import { supabase } from "../api/supabase";
import axios from "axios";
import { RunScriptOptions } from "../utils/run";
import { ContactRow } from "../../src";

export const ENV = ["MILLION_VERIFIER_API_KEY", "CAMPAIGN_ID"];

export default async function validateContactEmails({
    env,
}: RunScriptOptions<typeof ENV>) {
    const campaignContacts = await supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)")
        .is("contacts.email_validation_status", null)
        .neq("contacts.email", "email_not_unlocked@domain.com")
        .eq("campaign_id", env.CAMPAIGN_ID)
        .neq("next_action_status", "error")
        .neq("next_action_status", "completed");

    if (campaignContacts.error) {
        console.error(campaignContacts.error);
        return;
    }

    const contacts = campaignContacts.data.map(
        (contact) => contact.contacts,
    ) as ContactRow[];

    const processContact = async (contact: ContactRow) => {
        console.log(`Validating contact ${contact.email} (${contact.id})`);

        if (!contact.email) {
            console.log(`Contact ${contact.id} has no email`);

            const { error } = await supabase
                .from("contacts")
                .update({
                    do_not_send_reason: "Invalid email",
                })
                .eq("id", contact.id);

            if (error) {
                console.error(error);
                throw error;
            }

            const { error: updateCampaignContactsError } = await supabase
                .from("campaign_contacts")
                .update({
                    error: "Contact has no email",
                    next_action_at: null,
                    next_action_status: "error",
                })
                .eq("contact_id", contact.id);

            if (updateCampaignContactsError) {
                console.error(updateCampaignContactsError);
                throw updateCampaignContactsError;
            }

            const { error: cancelEmailsError } = await supabase
                .from("emails")
                .update({
                    status: "Cancelled",
                })
                .eq("contact_id", contact.id)
                .eq("status", "Scheduled");

            if (cancelEmailsError) {
                console.error(cancelEmailsError);
                throw cancelEmailsError;
            }

            return;
        }

        const result = await axios.get(
            "https://api.millionverifier.com/api/v3",
            {
                params: {
                    api: env.MILLION_VERIFIER_API_KEY,
                    email: contact.email,
                },
            },
        );

        if (result.data.result === "ok") {
            console.log(`Contact ${contact.email} (${contact.id}) is valid`);
            const { error } = await supabase
                .from("contacts")
                .update({
                    email_validation_status: result.data,
                    email_validated_at: new Date().toISOString(),
                })
                .eq("id", contact.id);

            if (error) {
                console.error(error);
                throw error;
            }
            return;
        }

        console.log(`Contact ${contact.email} (${contact.id}) is invalid`);

        const { error } = await supabase
            .from("contacts")
            .update({
                do_not_send_reason: "Invalid email",
                email_validation_status: result.data,
                email_validated_at: new Date().toISOString(),
            })
            .eq("id", contact.id);

        if (error) {
            console.error(error);
            throw error;
        }

        const { error: updateCampaignContactsError } = await supabase
            .from("campaign_contacts")
            .update({
                error: "Invalid email",
                next_action_at: null,
                next_action_status: "error",
            })
            .eq("contact_id", contact.id);

        if (updateCampaignContactsError) {
            console.error(updateCampaignContactsError);
            throw updateCampaignContactsError;
        }

        const { error: cancelEmailsError } = await supabase
            .from("emails")
            .update({
                status: "Cancelled",
            })
            .eq("contact_id", contact.id)
            .eq("status", "Scheduled");

        if (cancelEmailsError) {
            console.error(cancelEmailsError);
            throw cancelEmailsError;
        }
    };

    const BATCH_SIZE = 150;
    for (let i = 0; i < contacts.length; i += BATCH_SIZE) {
        const batch = contacts.slice(i, i + BATCH_SIZE);
        console.log(
            `Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(contacts.length / BATCH_SIZE)} (${batch.length} contacts)`,
        );

        try {
            await Promise.all(batch.map(processContact));
        } catch (error) {
            console.error(
                `Error processing batch starting at index ${i}:`,
                error,
            );
            return;
        }
    }
}
