import { supabase } from "../api/supabase";
import aesjs from "aes-js";
import { RunScriptOptions } from "../utils/run";

export const encrypt = (text: string, secret: string) => {
    if (!secret) {
        throw new Error("Missing AES_SECRET env var");
    }

    try {
        const key = aesjs.utils.utf8.toBytes(secret);
        const textBytes = aesjs.utils.utf8.toBytes(text);
        const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
        const encryptedBytes = aesCtr.encrypt(textBytes);
        const encryptedHex = aesjs.utils.hex.fromBytes(encryptedBytes);
        return encryptedHex;
    } catch (error) {
        console.log("error", error);
    }
};

export const ENV = ["AES_SECRET"] as const;

async function main({ env }: RunScriptOptions<typeof ENV>) {
    const { data: mailboxes, error } = await supabase
        .from("mailboxes")
        .select("id, access_token, refresh_token")
        .not("access_token", "is", null)
        .not("refresh_token", "is", null);

    if (error) {
        throw error;
    }

    if (mailboxes && mailboxes.length > 0) {
        for (const mailbox of mailboxes) {
            const encryptedAccessToken = encrypt(
                mailbox.access_token!,
                env.AES_SECRET,
            );
            const encryptedRefreshToken = encrypt(
                mailbox.refresh_token!,
                env.AES_SECRET,
            );

            const { error: updateError } = await supabase
                .from("mailboxes")
                .update({
                    access_token: encryptedAccessToken,
                    refresh_token: encryptedRefreshToken,
                })
                .eq("id", mailbox.id);

            if (updateError) {
                console.error(
                    `Failed to update tokens for mailbox id: ${mailbox.id}`,
                    updateError,
                );
            } else {
                console.log(
                    `Successfully encrypted tokens for mailbox id: ${mailbox.id}`,
                );
            }
        }
    } else {
        console.log("No mailboxes found that require encryption.");
    }
    console.log("Migration completed successfully.");
}

export default main;
