import { z } from "zod";
import {
    contactNextAction,
    ctaPreferenceType,
    emailPromptsType,
} from "./enums";

export const emailPromptsRow = z.object({
    id: z.string().describe("The unique ID of the email prompts"),
    campaign_id: z.string().nullable(),
    workspace_id: z.string().nullable(),
    prompt_type: emailPromptsType,
    name: z.string(),
    description: z.string().nullable(),
    body_prompt: z.string().nullable(),
    subject_prompt: z.string().nullable(),
    cta_preference: ctaPreferenceType.nullable(),
    email_prompt_type: contactNextAction.nullable(),
    is_video_email: z.boolean().nullable().default(true),
    video_subject_prompt: z.string().nullable(),
    video_body_prompt: z.string().nullable(),
    example_subject: z.string().nullable(),
    example_body: z.string().nullable(),
    example_subject_video: z.string().nullable(),
    example_body_video: z.string().nullable(),
    example_sender: z.string().nullable(),
    example_recipient: z.string().nullable(),
    index: z.number(),
    created_at: z.string(),
    freeform_subject_prompt: z.string().nullable(),
    freeform_body_prompt: z.string().nullable(),
    use_literal_template: z.boolean().optional().default(false),
});

export const emailPromptInsert = emailPromptsRow.partial({
    id: true,
    workspace_id: true,
    prompt_type: true,
    created_at: true,
    freeform_subject_prompt: true,
    freeform_body_prompt: true,
    use_literal_template: true,
});

export const emailPromptInsertUpdate = emailPromptsRow.partial();

export type EmailPromptRow = z.infer<typeof emailPromptsRow>;
// Type for prompts where sensitive fields might be excluded (for default prompts)
export type EmailPromptCardRow = Omit<
    EmailPromptRow,
    | "body_prompt"
    | "subject_prompt"
    | "video_body_prompt"
    | "video_subject_prompt"
    | "freeform_subject_prompt"
    | "freeform_body_prompt"
    | "use_literal_template"
> &
    Partial<
        Pick<
            EmailPromptRow,
            | "body_prompt"
            | "subject_prompt"
            | "video_body_prompt"
            | "video_subject_prompt"
            | "freeform_subject_prompt"
            | "freeform_body_prompt"
            | "use_literal_template"
        >
    >;
export type EmailPromptInsert = z.infer<typeof emailPromptInsert>;
export type EmailPromptUpdate = z.infer<typeof emailPromptInsertUpdate>;
