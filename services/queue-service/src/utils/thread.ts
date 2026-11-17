import { ParsedMail } from "mailparser";
import { supabase } from "../services/supabase";
import log from "./log";
import { isReplyOrForward, normalizeSubject } from "./email";

// TODO: Add error logging
export const getParentEmail = async (messageId: string, email: ParsedMail) => {
    const { references, inReplyTo, subject, from } = email;
    const fromEmail = from?.value?.[0].address;

    if (!fromEmail) {
        log.warn("From email is empty", {
            messageId,
        });

        return null;
    }

    if (!references && !inReplyTo && (!subject || !isReplyOrForward(subject))) {
        log.warn("Not a reply or forward email", {
            messageId,
        });
        return null;
    }

    if (Array.isArray(references)) {
        // Some email replies from leads can have multiple references, meaning they hit reply all or something similar
        // This returns the last email that was sent from the user that the reply replied to
        log.debug("Got email with multiple references", {
            messageId,
            references,
        });

        const { data, error } = await supabase
            .from("emails")
            .select("id,campaign_id,contact_id")
            .in("message_id", references)
            .eq("status", "Sent")
            .not("campaign_id", "is", null)
            .not("contact_id", "is", null)
            .order("sent_at", { ascending: false })
            .limit(1);

        if (error) {
            log.error("Error fetching reply email from references", {
                error,
                references,
            });

            throw error;
        }

        if (data[0]) {
            log.debug("Found parent email", {
                messageId,
                references,
                parentEmail: data[0],
            });

            return data[0];
        }
    }

    if (references) {
        const { data, error } = await supabase
            .from("emails")
            .select("id,campaign_id,contact_id")
            .eq(
                "message_id",
                Array.isArray(references) ? references[0] : references,
            )
            .not("campaign_id", "is", null)
            .not("contact_id", "is", null)
            .maybeSingle();
        if (error) {
            throw error;
        }

        if (data) {
            return data;
        }
    }

    // Fetch by inReplyTo
    if (inReplyTo) {
        if (Array.isArray(inReplyTo)) {
            log.warn("Array of inReplyTo aren't supported", {
                MessageId: messageId,
            });

            return null;
        }

        const { data, error } = await supabase
            .from("emails")
            .select("id,campaign_id,contact_id")
            .eq("message_id", inReplyTo)
            .not("campaign_id", "is", null)
            .not("contact_id", "is", null)
            .maybeSingle();
        if (error) {
            throw error;
        }

        if (data) {
            return data;
        }
    }

    // Fetch by subject
    if (subject) {
        const normalizedSubject = normalizeSubject(subject);

        const { data, error } = await supabase
            .from("emails")
            .select("id,campaign_id,contact_id")
            .contains("to_email", [fromEmail])
            .like("subject", `%${normalizedSubject}`)
            .not("campaign_id", "is", null)
            .not("contact_id", "is", null)
            .order("date", { ascending: false })
            .order("received_at", { ascending: false })
            .order("created_at", { ascending: false })
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (data) {
            return data;
        }
    }

    return null;
};
