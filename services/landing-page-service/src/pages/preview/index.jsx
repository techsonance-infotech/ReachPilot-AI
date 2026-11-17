import CustomVideoLandingPageComponent from "../../components/custom-video-landing-page";
import Head from "next/head";

export default function CustomVideoLandingPagePreview({ campaignData }) {
  const title = `${campaignData.person_name} (Preview)`;

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="robots" content="noindex" />
      </Head>

      <CustomVideoLandingPageComponent
        logoUrl={campaignData.logo_image}
        bannerUrl={
          campaignData.hero_banner_image ||
          "https://videoshq.s3.us-east-2.amazonaws.com/envelopes.png"
        }
        title={title}
        subtitle={campaignData.custom_message}
        videoUrl={campaignData.video_url_in_s3}
        embedUrl={campaignData.embed_url}
        backgroundColor={campaignData.background_color || "#000000"}
        primaryColor={campaignData.primary_button_color || "#ffffff"}
        callToActionText={campaignData.call_to_action_text}
        callToActionUrl={campaignData.call_to_action_url}
      />
    </>
  );
}

export async function getServerSideProps(context) {
  const { req, query } = context;

  // Retrieve token from query parameter or Authorization header
  const token = query.data || req.headers.authorization?.split(" ")[1];
  console.log("token", token);

  if (!token) {
    return {
      notFound: true,
    };
  }

  try {
    const base64Data = decodeURIComponent(token);
    const jsonString = atob(base64Data);
    const data = JSON.parse(jsonString);

    //TODO: Change base64 to JWT
    // Verify JWT token
    //jwt.verify(token, JWT_SECRET);

    console.log("Decoded JWT token", data);

    // If token is valid, proceed with extracting data
    const {
      personName,
      companyName,
      message,
      banner,
      logo,
      video,
      embed,
      bgcolor,
      btncolor,
      ctaText,
      ctaUrl,
    } = data;

    const previewData = {
      person_name: personName || "Video for Bob",
      custom_message:
        message ||
        `Elevate your business with solutions designed just for you, Bob!`,
      hero_banner_image:
        banner || "https://videoshq.s3.us-east-2.amazonaws.com/demo/banner.jpg",
      logo_image:
        logo || "https://videoshq.s3.us-east-2.amazonaws.com/demo/logo.jpg",
      video_url_in_s3:
        video || "https://videoshq.s3.us-east-2.amazonaws.com/demo/video.webm",
      embed_url:
        embed || "https://calendly.com/embed-demo-sales/discovery-call",
      background_color: bgcolor || "#FFFFFF",
      primary_button_color: btncolor || "#FFD41C",
      call_to_action_text: ctaText || "Click Here",
      call_to_action_url: ctaUrl || "#",
    };

    return {
      props: {
        campaignData: previewData,
      },
    };
  } catch (error) {
    console.error("JWT validation failed:", error);

    // Redirect or show an error page if the token is invalid
    return {
      notFound: true,
    };
  }
}
