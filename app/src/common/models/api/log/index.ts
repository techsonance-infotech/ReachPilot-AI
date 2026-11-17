import { z } from "zod";

export const logLevel = z.enum(["debug", "info", "warn", "error"]);
export type LogLevel = z.infer<typeof logLevel>;

export const logBody = z.object({
    log_level: logLevel.optional().default(logLevel.Values.debug),
    message: z.string(),
    meta: z.any(),
});
export type LogBody = z.infer<typeof logBody>;
