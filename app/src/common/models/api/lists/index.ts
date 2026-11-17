import { z } from "zod";

export const csvHeader = z.object({
    headerName: z
        .string()
        .describe("The name of the header in the CSV file (First row)"),
    fieldName: z
        .string()
        .describe(
            "The name of the field from the database, this is which field the header will be saved to",
        ),
});
export type CsvHeader = z.infer<typeof csvHeader>;

export const csvRow = z.record(z.string(), z.unknown());
export type CsvRow = z.infer<typeof csvRow>;

export const getContactListCountParams = z.object({
    sourceType: z.enum(["CSV", "Salesforce", "Hubspot"]),
});
export type GetContactListCountParams = z.infer<
    typeof getContactListCountParams
>;

export const getContactListCountResponse = z.object({
    count: z.number(),
});
export type GetContactListCountResponse = z.infer<
    typeof getContactListCountResponse
>;
