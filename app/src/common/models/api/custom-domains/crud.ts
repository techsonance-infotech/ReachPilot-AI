import { z } from "zod";

export const createCustomDomainBody = z.object({
    domain: z.string().min(1),
});

export type CreateCustomDomainBody = z.infer<typeof createCustomDomainBody>;
