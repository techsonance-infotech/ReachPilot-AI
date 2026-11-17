import { Json as JsonSupabase } from "../types/supabase";
import { z } from "zod";

export const withId = z.object({
    id: z.string(),
});
export type WithId<T> = T & { id: string };

export const json: z.ZodType<JsonSupabase> = z.lazy(() =>
    z
        .string()
        .or(z.number())
        .or(z.boolean())
        .or(z.record(z.string(), json.optional()))
        .or(z.array(json))
        .nullable(),
);
export type Json = z.infer<typeof json>;
