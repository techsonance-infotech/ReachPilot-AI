import axios from "axios";
import Head from "next/head";
import LandingPageSettingsForm from "../components/VideoLandingPageSettingsForm";

// URL validation function to prevent SSRF
function validateUrl(url) {
  try {
    const urlObj = new URL(url);

    // Check if it's a testing URL (localhost or IP)
    if (
      urlObj.hostname === "localhost" ||
      urlObj.hostname === "127.0.0.1" ||
      urlObj.hostname === "app"
    ) {
      return true;
    }

    // For non-testing URLs, enforce HTTPS and domain whitelist
    if (urlObj.protocol !== "https:") {
      throw new Error("Only HTTPS URLs are allowed");
    }

    // Add domain whitelist - only allow your own domain
    const allowedDomains = ["reachpilot.ai"];
    if (!allowedDomains.some((domain) => urlObj.hostname.includes(domain))) {
      throw new Error("Domain not in allowlist");
    }
    return true;
  } catch (error) {
    return false;
  }
}

// Validate and sanitize the ID parameter
function validateId(id) {
  if (!id || typeof id !== "string") {
    return false;
  }
  // Allow only alphanumeric characters and hyphens, reasonable length
  const isValid = /^[a-zA-Z0-9-]{1,50}$/.test(id);
  return isValid;
}

export default function CustomVideoLandingPage({ campaignData }) {
  const title = campaignData?.person_name;

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta property="og:title" content={title} />
        <meta property="og:description" content={campaignData.custom_message} />
        <meta property="og:image" content={campaignData.hero_banner_image} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta
          name="twitter:description"
          content={campaignData.custom_message}
        />
        <meta name="twitter:image" content={campaignData.hero_banner_image} />
      </Head>

      <LandingPageSettingsForm
        initialData={transformCampaignData(campaignData)}
      />
    </>
  );
}

function transformCampaignData(data) {
  if (!data) return {};

  return {
    id: data.id,
    name: data.name,
    sections: {
      header: {
        message: data.person_name,
        backgroundGradient: data.header_background_gradient,
        textColor: data.header_text_color,
      },
      hero: {
        subtitle: data.custom_message,
        videoUrl: data.hero_video_url,
        alternativeMeetingUrl: data.hero_alternative_meeting_url,
        alternativeMeetingButtonText: data.hero_alternative_meeting_button_text,
        backgroundGradient: data.hero_background_gradient,
        textColor: data.hero_text_color,
        ctaTextColor: data.hero_cta_text_color,
      },
      testimonials: {
        title: data.testimonials_title,
        widgets: data.testimonial_widgets || [],
        showSection: data.testimonials_show_section,
        sectionHeaderColor: data.testimonials_header_color,
        sectionBackgroundColor: data.testimonials_background_color,
        cardTextColor: data.testimonials_card_text_color,
        cardBackgroundColor: data.testimonials_card_background_color,
      },
      features: {
        title: data.features_title,
        widgets: data.feature_widgets || [],
        showSection: data.features_show_section,
        sectionHeaderColor: data.features_header_color,
        sectionBackgroundColor: data.features_background_color,
        cardTextColor: data.features_card_text_color,
        cardBackgroundColor: data.features_card_background_color,
      },
      footer: {
        companyName: data.footer_company_name,
      },
    },
    settings: {
      primaryColor: data.primary_color,
      secondaryColor: data.secondary_color,
      backgroundColor: "#ffffff",
    },
    video_url_in_s3: data.video_url_in_s3,
    background_color: data.background_color,
    primary_button_color: data.primary_button_color,
    logo_image: data.logo_image,
    logo_text: data.logo_text,
    hero_banner_image: data.hero_banner_image,
    embed_url: data.embed_url,
    call_to_action_text: data.call_to_action_text,
    call_to_action_url: data.call_to_action_url,
    sender_information: data.sender_information,
  };
}

export async function getServerSideProps(context) {
  const { id } = context.params;

  // Validate the ID parameter to prevent SSRF
  if (!validateId(id)) {
    console.error("Invalid ID parameter:", id);
    return {
      notFound: true,
    };
  }

  // Validate base URL to prevent SSRF
  const baseUrl = process.env.REACHPILOT_APP_URL;
  if (!baseUrl || !validateUrl(baseUrl)) {
    console.error("Invalid or missing REACHPILOT_APP_URL environment variable");
    return {
      notFound: true,
    };
  }

  try {
    const { data: campaignData } = await axios.get(
      `${baseUrl}/api/custom-videos/${id}`,
    );

    try {
      // Record page view - using the same validated baseUrl and id
      axios.post(`${baseUrl}/api/campaign-videos/${id}/click`);
    } catch (error) {
      console.error("Error adding click event:", error);
    }

    return {
      props: { campaignData },
    };
  } catch (error) {
    console.error("Error fetching campaign data:", {
      status: error?.response?.status,
      data: error?.response?.data,
    });
    return {
      notFound: true,
    };
  }
}
