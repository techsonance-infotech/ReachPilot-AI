import { supabase } from "../api/supabase";
import { EmailRow } from "../../src/models/db/emails";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

async function main() {
    dayjs.extend(utc);
    dayjs.extend(timezone);

    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("status", "Scheduled")
        .not("send_at", "is", null);

    if (error) {
        throw error;
    }

    // Group by mailbox_id and day
    const emailsByMailboxIdAndDay = data.reduce(
        (acc, email) => {
            const mailboxId = email.mailbox_id;
            const day = dayjs(email.send_at).format("YYYY-MM-DD");

            acc[mailboxId] = acc[mailboxId] || {};
            acc[mailboxId][day] = acc[mailboxId][day] || [];
            acc[mailboxId][day].push(email);

            return acc;
        },
        {} as Record<string, Record<string, EmailRow[]>>,
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabaseCalls: any[] = [];

    Object.entries(emailsByMailboxIdAndDay).forEach(([_, emailsByDay]) => {
        Object.entries(emailsByDay).forEach(([_, emails]) => {
            const sortedEmails = emails.sort(
                (a, b) =>
                    dayjs(a.send_at).valueOf() - dayjs(b.send_at).valueOf(),
            );

            let currentDate = dayjs(sortedEmails[0].send_at)
                .tz("America/Los_Angeles")
                .startOf("day")
                .set("hour", 8);

            const workingHours = 8 * 60; // 8 hours in minutes
            const incrementMinutes = workingHours / sortedEmails.length;

            sortedEmails.forEach((email) => {
                const randomOffset = Math.random() * 3 - 1.5; // Random number between -1.5 and 1.5

                const newSendAt = currentDate
                    .add(randomOffset, "minutes")
                    .toISOString();

                currentDate = currentDate.add(incrementMinutes, "minutes");

                supabaseCalls.push(
                    supabase
                        .from("emails")
                        .update({ send_at: newSendAt })
                        .eq("id", email.id),
                );
            });
        });
    });

    const results = await Promise.all(supabaseCalls);

    results.forEach((result) => {
        if (result.error) {
            console.error(result.error);
        }
    });
}

export default main;
