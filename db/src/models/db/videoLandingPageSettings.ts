import { z } from "zod";

export const testimonialWidgetSchema = z.object({
    id: z.string(),
    data: z.object({
        quote: z.string().nullable(),
        author: z.string().nullable(),
        company: z.string().nullable(),
        avatarUrl: z.string().nullable(),
        rating: z.number().nullable(),
    }),
});

export const featureWidgetSchema = z.object({
    id: z.string(),
    data: z.object({
        title: z.string().nullable(),
        text: z.string().nullable(),
        icon: z.string().nullable(),
        link: z.string().nullable(),
    }),
});

export type TestimonialWidget = z.infer<typeof testimonialWidgetSchema>;
export type FeatureWidget = z.infer<typeof featureWidgetSchema>;

export const videoLandingPageSettingsRow = z.object({
    id: z.string().uuid().describe("The unique ID for this video landing page"),
    name: z.string().describe("The name of the video landing page"),
    background_color: z
        .string()
        .describe(
            "The background color of the landing page in hex format (#RRGGBB)",
        ),
    primary_button_color: z
        .string()
        .describe(
            "The primary button color of the landing page in hex format (#RRGGBB)",
        ),
    logo_text: z
        .string()
        .nullable()
        .describe("The Logo text of the landing page"),
    logo_image: z
        .string()
        .url("Invalid logo image URL")
        .describe("The file path or URL to the uploaded logo image"),
    hero_banner_image: z
        .string()
        .describe("The file path or URL to the uploaded hero banner image"),
    embed_url: z.string().nullable().describe("The Calendly embed code"),
    call_to_action_text: z
        .string()
        .nullable()
        .describe("The text for the call to action button"),
    call_to_action_url: z
        .string()
        .nullable()
        .describe("The URL for the call to action button"),
    workspace_id: z
        .string()
        .uuid()
        .describe("The ID of the workspace this landing page belongs to"),
    created_at: z
        .string()
        .nullable()
        .describe("The date and time when the video landing page was created"),
    updated_at: z
        .string()
        .nullable()
        .describe(
            "The date and time when the video landing page was last updated",
        ),
    header_message: z
        .string()
        .nullable()
        .describe("Message displayed in the header"),
    header_background_gradient: z
        .string()
        .nullable()
        .describe("Gradient style for header background"),
    header_text_color: z
        .string()
        .nullable()
        .default("#ffffff")
        .describe("Text color for header"),
    hero_subtitle: z.string().describe("Subtitle in the hero section"),
    hero_video_url: z.string().describe("URL of the video in hero section"),
    hero_alternative_meeting_url: z
        .string()
        .nullable()
        .describe("Alternative meeting URL"),
    hero_alternative_meeting_button_text: z
        .string()
        .nullable()
        .describe("Text for alternative meeting button"),
    hero_background_gradient: z
        .string()
        .nullable()
        .default("black")
        .describe("Gradient style for hero background"),
    hero_text_color: z
        .string()
        .nullable()
        .default("#ffffff")
        .describe("Text color for hero section"),
    hero_cta_text_color: z
        .string()
        .nullable()
        .default("#ffffff")
        .describe("Text color for CTA button"),
    testimonials_title: z
        .string()
        .nullable()
        .describe("Title for testimonials section"),
    testimonials_show_section: z
        .boolean()
        .nullable()
        .default(true)
        .describe("Whether to show testimonials section"),
    testimonials_header_color: z
        .string()
        .nullable()
        .default("#FFFFFF")
        .describe("Color for testimonials header"),
    testimonials_background_color: z
        .string()
        .nullable()
        .default("#1A1A1A")
        .describe("Background color for testimonials section"),
    testimonials_card_text_color: z
        .string()
        .nullable()
        .default("#F0F0F0")
        .describe("Text color for testimonial cards"),
    testimonials_card_background_color: z
        .string()
        .nullable()
        .default("#2D2D2D")
        .describe("Background color for testimonial cards"),
    features_title: z
        .string()
        .nullable()
        .describe("Title for features section"),
    features_show_section: z
        .boolean()
        .nullable()
        .default(true)
        .describe("Whether to show features section"),
    features_header_color: z
        .string()
        .nullable()
        .default("#FFFFFF")
        .describe("Color for features header"),
    features_background_color: z
        .string()
        .nullable()
        .default("#1A1A1A")
        .describe("Background color for features section"),
    features_card_text_color: z
        .string()
        .nullable()
        .default("#F0F0F0")
        .describe("Text color for feature cards"),
    features_card_background_color: z
        .string()
        .nullable()
        .default("#2D2D2D")
        .describe("Background color for feature cards"),
    footer_company_name: z
        .string()
        .nullable()
        .describe("Company name in the footer"),
    primary_color: z
        .string()
        .nullable()
        .default("#000000")
        .describe("Primary color for the landing page"),
    secondary_color: z
        .string()
        .nullable()
        .default("#0071e3")
        .describe("Secondary color for the landing page"),
    testimonial_widgets: z
        .array(testimonialWidgetSchema)
        .nullable()
        .default([])
        .describe("Testimonial widgets"),
    feature_widgets: z
        .array(featureWidgetSchema)
        .nullable()
        .default([])
        .describe("Feature widgets"),
});

export const videoLandingPageSettingsInsert =
    videoLandingPageSettingsRow.partial({
        id: true,
        created_at: true,
        updated_at: true,
    });

export const videoLandingPageSettingsUpdate =
    videoLandingPageSettingsRow.partial();

export type VideoLandingPageSettingsRow = z.infer<
    typeof videoLandingPageSettingsRow
>;
export type VideoLandingPageSettingsInsert = z.infer<
    typeof videoLandingPageSettingsInsert
>;
export type VideoLandingPageSettingsUpdate = z.infer<
    typeof videoLandingPageSettingsUpdate
>;
