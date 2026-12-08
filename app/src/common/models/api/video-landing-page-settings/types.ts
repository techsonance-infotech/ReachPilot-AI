import { videoLandingPageSettingsRow } from "@reachpilot-ai/db";
import { z } from "zod";

export interface VideoLandingPageType {
    id: string;
    title: string;
    background_color: string;
    primary_button_color: string;
    logo_image: string;
    logo_text: string;
    hero_banner_image: string;
    embed_url: string;
    call_to_action_text: string;
    call_to_action_url: string;
    sections: {
        hero: {
            subtitle: string;
            textColor: string;
            videoUrl: string;
            alternativeMeetingUrl: string;
            alternativeMeetingButtonText: string;
            ctaTextColor: string;
            backgroundGradient: string;
            backgroundType: string;
        };
        features: {
            title: string;
            description: string;
            features: Array<{
                id: string;
                title: string;
                text: string;
                icon: string;
                link: string;
                fontSize: number;
            }>;
        };
        testimonials: {
            title: string;
            description: string;
            testimonials: Array<{
                id: string;
                quote: string;
                author: string;
                company: string;
                rating: number;
                avatarUrl: string;
            }>;
        };
    };
    createdAt: string;
    updatedAt: string;
}

export interface VideoLandingPageApiResponse {
    data: {
        id: string;
        name: string | null;
        call_to_action_url: string | null;
        created_at: string | null;
        updated_at: string | null;
    }[];
    pagination: {
        current_page?: number;
        per_page?: number;
        total: number;
    };
}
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

export const testimonialWidgetsSchema = z
    .array(testimonialWidgetSchema)
    .nullable();
export const featureWidgetsSchema = z.array(featureWidgetSchema).nullable();

export type TestimonialWidget = z.infer<typeof testimonialWidgetSchema>;
export type FeatureWidget = z.infer<typeof featureWidgetSchema>;

export const createVideoLandingPageSettingsBody =
    videoLandingPageSettingsRow.partial({
        id: true,
        workspace_id: true,
        created_at: true,
        updated_at: true,
    });

export const updateVideoLandingPageSettingsBody =
    videoLandingPageSettingsRow.partial();

export const deleteVideoLandingPageSettingsResponse = z.object({
    success: z.boolean(),
});

export type CreateVideoLandingPageSettingsBody = z.infer<
    typeof createVideoLandingPageSettingsBody
>;
export type UpdateVideoLandingPageSettingsBody = z.infer<
    typeof updateVideoLandingPageSettingsBody
>;
export type DeleteVideoLandingPageSettingsResponse = z.infer<
    typeof deleteVideoLandingPageSettingsResponse
>;
