import config from "@/config";
import logger from "@/utils/log";
import { DecryptError } from "@/utils/routes/DecryptError";
import aesjs from "aes-js";

export function decrypt(text: string, log = logger) {
    try {
        const secret = config.secrets.AES;

        const key = aesjs.utils.utf8.toBytes(secret);

        const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
        const encryptedBytes = aesjs.utils.hex.toBytes(text);
        const decryptedBytes = aesCtr.decrypt(encryptedBytes);

        const decryptedText = aesjs.utils.utf8.fromBytes(decryptedBytes);

        return decryptedText.trim();
    } catch (error) {
        log.warn("Failed to decrypt", {
            error,
            input: text,
        });
        throw new DecryptError();
    }
}

export const encrypt = (text: string, log = logger) => {
    try {
        const secret = config.secrets.AES;

        const key = aesjs.utils.utf8.toBytes(secret);

        const textBytes = aesjs.utils.utf8.toBytes(text);
        const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
        const encryptedBytes = aesCtr.encrypt(textBytes);

        const encryptedHex = aesjs.utils.hex.fromBytes(encryptedBytes);

        return encryptedHex;
    } catch (error) {
        log.error("Failed to encrypt", {
            error,
            input: text,
        });

        throw error;
    }
};

// Not encryption, but it's a good enough place for these functions
export function encodeMessageToBase64(message: string) {
    return Buffer.from(message).toString("base64");
}

export function decodeMessageFromBase64(message: string) {
    return Buffer.from(message, "base64").toString();
}
