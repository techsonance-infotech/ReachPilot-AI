import {
    FeatureWidget,
    TestimonialWidget,
} from "@/common/models/api/video-landing-page-settings/types";

export interface LandingPageType {
    id: string;
    name: string;
    background_color: string;
    primary_button_color: string;
    logo_image: string;
    logo_text: string | null;
    hero_banner_image: string;
    embed_url: string | null;
    call_to_action_text: string | null;
    call_to_action_url: string | null;
    sections: {
        header: {
            message: string | null;
            backgroundGradient: string | null;
            textColor: string | null;
        };
        hero: {
            subtitle: string;
            videoUrl: string;
            alternativeMeetingUrl: string | null;
            alternativeMeetingButtonText: string | null;
            backgroundGradient: string | null;
            textColor: string | null;
            ctaTextColor: string | null;
        };
        testimonials: {
            title: string | null;
            widgets: TestimonialWidget[] | null;
            showSection: boolean | null;
            sectionHeaderColor: string | null;
            sectionBackgroundColor: string | null;
            cardTextColor: string | null;
            cardBackgroundColor: string | null;
        };
        features: {
            title: string | null;
            widgets: FeatureWidget[] | null;
            showSection: boolean | null;
            sectionHeaderColor: string | null;
            sectionBackgroundColor: string | null;
            cardTextColor: string | null;
            cardBackgroundColor: string | null;
        };
        footer: {
            companyName: string | null;
        };
    };
    settings: {
        primaryColor: string | null;
        secondaryColor: string | null;
        backgroundColor: string | null;
    };
}

export interface SectionProps {
    landingPage: LandingPageType;
    setLandingPage: React.Dispatch<React.SetStateAction<LandingPageType>>;
    validationErrors?: Record<string, string>;
    setValidationErrors?: React.Dispatch<
        React.SetStateAction<Record<string, string>>
    >;
    selectedFeatureId?: string | null;
    setSelectedFeatureId?: (id: string | null) => void;
    selectedTestimonialId?: string | null;
    setSelectedTestimonialId?: (id: string | null) => void;
}
