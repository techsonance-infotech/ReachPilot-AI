import { z } from "zod";

export const emailQualityScore = z.object({
    subject_length: z.number().nullish(),
    word_count: z.number().nullish(),
    question_count: z.number().nullish(),
    reading_level: z.number().nullish(),
    positivity: z.number().nullish(),
    spam_word_count: z.number().nullish(),
});

export type EmailQualityScore = z.infer<typeof emailQualityScore>;

export const emailBounceResult = z.object({
    matches: z.any(),
    score: z.number(),
    bounced: z.boolean(),
    threshold: z.number(),
    status: z.object({
        code: z.string(),
        class: z.object({
            code: z.number(),
            message: z.string(),
        }),
    }),
    subject: z.object({
        code: z.string(),
        class: z.object({
            code: z.number(),
            message: z.string(),
        }),
    }),
    detail: z.object({
        code: z.string(),
        class: z.object({
            code: z.number(),
            message: z.string(),
        }),
    }),
    remoteMta: z.array(z.string()).nullish(),
    reportingMta: z.array(z.string()).nullish(),
    diagnosticCodes: z.array(z.string()).nullish(),
    action: z.string().nullish(),

    isHardBounce: z.boolean(),
    isSoftBounce: z.boolean(),
});

export type EmailBounceResult = z.infer<typeof emailBounceResult>;
