import { z } from "zod";

export function withId<T extends z.AnyZodObject>(schema: T) {
    return schema.extend({
        id: z.string(),
    });
}
export type WithId<T> = T & { id: string };
