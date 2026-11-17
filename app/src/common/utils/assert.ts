import { toNumber } from "@/common/utils/convert";

export function numberOrZero(num: unknown): number {
    num = toNumber(num);

    if (typeof num !== "number") {
        return 0;
    }

    if (!isFinite(num)) {
        return -1;
    }

    return Number(num);
}

export const urlRegex =
    /^(https?:\/\/)?(www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/;
