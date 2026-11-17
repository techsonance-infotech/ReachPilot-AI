import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend((_, c, d) => {
    c.prototype.getTimezone = function () {
        // @ts-expect-error $x is a private variable in dayjs
        // But that's the only place that contains the tz info
        return this.$x.$timezone ?? d.tz.guess();
    };
});

export default dayjs;
