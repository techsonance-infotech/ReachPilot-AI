import _ from "dayjs";

declare module "dayjs" {
    interface Dayjs {
        /**
         * Get the current timezone of the Dayjs class if set
         * If not specified, returns dayjs.tz.guess()
         *
         * e.g. `"America/Los_Angeles"`
         */
        getTimezone(): string;
    }
}
