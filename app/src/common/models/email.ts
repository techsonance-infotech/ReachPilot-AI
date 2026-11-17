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
