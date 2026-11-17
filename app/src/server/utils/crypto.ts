import aesjs from "aes-js";
import config from "@/server/config";

export const encrypt = (text: string) => {
    const secret = config.crypto.AES_SECRET;

    if (!secret) {
        throw new Error("Missing AES_SECRET env var");
    }

    const key = aesjs.utils.utf8.toBytes(secret);

    const textBytes = aesjs.utils.utf8.toBytes(text);
    const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
    const encryptedBytes = aesCtr.encrypt(textBytes);

    const encryptedHex = aesjs.utils.hex.fromBytes(encryptedBytes);

    return encryptedHex;
};

export const decrypt = (text: string) => {
    const secret = config.crypto.AES_SECRET;

    if (!secret) {
        throw new Error("Missing AES_SECRET env var");
    }

    const key = aesjs.utils.utf8.toBytes(secret);

    const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
    const encryptedBytes = aesjs.utils.hex.toBytes(text);
    const decryptedBytes = aesCtr.decrypt(encryptedBytes);

    const decryptedText = aesjs.utils.utf8.fromBytes(decryptedBytes);

    return decryptedText;
};
