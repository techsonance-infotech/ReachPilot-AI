import React from "react";
import Loader from "@/client/components/Loader";
import LandingPageSettingsForm from "../../videoLandingPage/VideoLandingPageSettingsForm";
import { LandingPageType } from "../../videoLandingPage/types";
import { useQuery } from "@tanstack/react-query";
import { videoLandingPageApi } from "@/client/api/query-keys/video-landing-page-settings";
import { VideoLandingPageSettingsRow } from "@reachpilot-ai/db";
interface PageProps {
  params: {
    id: string;
  };
}

const EditLandingVideoSettings = ({ params }: PageProps) => {
  const { data: landingPageData, isLoading } = useQuery(
    videoLandingPageApi.single(params.id),
  );

  if (isLoading) {
    return (
      <div className="h-screen w-full">
        <Loader size={30} />
      </div>
    );
  }

  if (!landingPageData) {
    return <div>Video Landing page not found</div>;
  }
  return <NewDesign initialData={landingPageData} />;
};

export default EditLandingVideoSettings;

interface NewDesignProps {
  initialData: VideoLandingPageSettingsRow;
}

function NewDesign({ initialData }: NewDesignProps) {
  const {
    id,
    name,
    header_message,
    header_background_gradient,
    header_text_color,
    hero_subtitle,
    hero_video_url,
    hero_alternative_meeting_url,
    hero_alternative_meeting_button_text,
    hero_background_gradient,
    hero_text_color,
    hero_cta_text_color,
    testimonials_title,
    testimonials_show_section,
    testimonials_header_color,
    testimonials_background_color,
    testimonials_card_text_color,
    testimonials_card_background_color,
    features_title,
    features_show_section,
    features_header_color,
    features_background_color,
    features_card_text_color,
    features_card_background_color,
    footer_company_name,
    primary_color,
    secondary_color,
    testimonial_widgets,
    feature_widgets,

    //
    background_color,
    primary_button_color,
    logo_image,
    hero_banner_image,
    embed_url,
    call_to_action_text,
    call_to_action_url,
    logo_text,
  } = initialData || {};

  const initialLandingPage: LandingPageType = {
    id,
    name,
    sections: {
      header: {
        message: header_message,
        backgroundGradient: header_background_gradient,
        textColor: header_text_color,
      },
      hero: {
        subtitle: hero_subtitle,
        videoUrl: hero_video_url,
        alternativeMeetingUrl: hero_alternative_meeting_url,
        alternativeMeetingButtonText: hero_alternative_meeting_button_text,
        backgroundGradient: hero_background_gradient,
        textColor: hero_text_color,
        ctaTextColor: hero_cta_text_color,
      },
      testimonials: {
        title: testimonials_title,
        widgets: testimonial_widgets,
        showSection: testimonials_show_section,
        sectionHeaderColor: testimonials_header_color,
        sectionBackgroundColor: testimonials_background_color,
        cardTextColor: testimonials_card_text_color,
        cardBackgroundColor: testimonials_card_background_color,
      },
      features: {
        title: features_title,
        widgets: feature_widgets,
        showSection: features_show_section,
        sectionHeaderColor: features_header_color,
        sectionBackgroundColor: features_background_color,
        cardTextColor: features_card_text_color,
        cardBackgroundColor: features_card_background_color,
      },
      footer: {
        companyName: footer_company_name,
      },
    },
    settings: {
      primaryColor: primary_color,
      secondaryColor: secondary_color,
      backgroundColor: "#ffffff",
    },

    background_color,
    primary_button_color,
    logo_image,
    hero_banner_image,
    embed_url,
    logo_text,
    call_to_action_text,
    call_to_action_url,
  };

  return (
    <>
      <LandingPageSettingsForm initialData={initialLandingPage} mode="edit" />
    </>
  );
}
