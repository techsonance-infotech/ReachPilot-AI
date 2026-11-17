import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);
dayjs.extend(relativeTime);

export function getLocale() {
    if (typeof navigator !== "undefined" && navigator.language) {
        return navigator.language;
    }

    return "en-US";
}

export function formatDate(date: string | number | Date | Dayjs) {
    const locale = getLocale();

    return dayjs(date).toDate().toLocaleDateString(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

// Initialize dayjs with the correct locale
// If it's running in a browser, it will use the user's locale
// In Node it will default to "en-US"
export default dayjs;
