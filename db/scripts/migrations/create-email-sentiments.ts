/**
 * Retroactively finds all reply emails with no sentiment and adds them
 */

import { BounceResult } from "baunsu";
import { updateEmail } from "@reachpilot-ai/queue-service/src/components/follower/database";
import {
    emailSentiment,
    EmailSentiment,
    emailStatus,
} from "../../src/models/db/enums";
import { getEmailSentiment } from "@reachpilot-ai/queue-service/src/services/llm";
import { supabase } from "@reachpilot-ai/queue-service/src/services/supabase";
import { isEmailBounce } from "@reachpilot-ai/queue-service/src/utils/email";

async function getEmailsWithNoSentiment() {
    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .or("sentiments.is.null,sentiments.eq.{}")
        .eq("status", emailStatus.Values.Received);

    if (error) {
        throw error;
    }

    return data;
}

async function script() {
    try {
        const emails = await getEmailsWithNoSentiment();

        await Promise.all(
            emails.map(async (email) => {
                const sentiment = await getEmailSentiment({
                    email: {
                        body_html: email.body_html as string,
                        body_text: email.body_text as string,
                        subject: email.subject as string,
                    },
                });

                let bounceEmail: BounceResult | null = null;
                if (email.source) {
                    bounceEmail = await isEmailBounce(email.source);
                }

                const emailSentiments: EmailSentiment[] = [];

                if (bounceEmail?.bounced || sentiment.bounced) {
                    emailSentiments.push(emailSentiment.Values.Bounced);
                } else if (sentiment.out_of_office) {
                    emailSentiments.push(
                        emailSentiment.Values["Out of office"],
                    );
                } else if (sentiment.sender_wants_to_unsubscribe) {
                    emailSentiments.push(emailSentiment.Values.Unsubscribed);
                } else if (
                    sentiment.book_a_meeting ||
                    sentiment.sentiment === "Positive" ||
                    sentiment.sentiment === "Neutral"
                ) {
                    emailSentiments.push(emailSentiment.Values.Positive);
                } else if (sentiment.sentiment === "Negative") {
                    emailSentiments.push(emailSentiment.Values.Negative);
                } else {
                    throw new Error("Could not determine email sentiment");
                }
                emailSentiments.push(emailSentiment.Values.Replied);

                console.log(`Updating email ${email.id}`, {
                    emailSentiments,
                });

                return updateEmail({
                    id: email.id,
                    sentiments: emailSentiments,
                });
            }),
        );
    } catch (error) {
        console.error("Error creating email sentiments", error);
    }
}

script();
