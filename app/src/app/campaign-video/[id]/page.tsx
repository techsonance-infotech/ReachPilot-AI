import { RouteParameters } from "@/types";
import { ChakraButton } from "@/client/components/ui/chakra-button";
import { PhoneIcon } from "@heroicons/react/24/solid";
import Script from "next/script";
import Link from "next/link";
import sanitize from "sanitize-html";
import { getCampaignVideo } from "@/server/components/campaign-videos/database";
import { Text } from "@/client/components/ui/text";

type CampaignVideoRouteParameters = RouteParameters<
  "id",
  | "video_url"
  | "calendly_url"
  | "person_name"
  | "company_name"
  | "message"
  | "meeting_url"
  | "title"
>;

export default async function CampaignVideo(props: CampaignVideoRouteParameters) {
  const searchParams = await props.searchParams;
  const params = await props.params;

  const {
    id
  } = params;

  const campaignVideo = await getCampaignVideo(id);

  const company =
    searchParams.company_name ||
    campaignVideo?.contacts.company_name ||
    "your company";
  const personName =
    searchParams.person_name ||
    campaignVideo?.contacts.first_name ||
    campaignVideo?.contacts.name?.split(" ")[0];
  const title = searchParams.title || campaignVideo?.title || (
    <>
      Video for <Text className="inline text-[#FFD41C]">{personName}</Text>
    </>
  );
  const message =
    searchParams.message ||
    campaignVideo?.message_html ||
    campaignVideo?.message_text ||
    `Hey <u>${personName}</u>! I made a quick video for you to explain how<br><b>${company}</b> can benefit from automated outreach`;
  const videoUrl = searchParams.video_url || campaignVideo?.video_url;
  const calendlyUrl = searchParams.calendly_url || campaignVideo?.calendly_url;
  const meetingUrl = searchParams.meeting_url || campaignVideo?.meeting_url;

  function getCalendlyUrl(url: string) {
    const calendlyUrl = new URL(url);
    if (!calendlyUrl.host.includes("calendly.com")) {
      return null;
    }

    calendlyUrl.search = "";
    calendlyUrl.searchParams.set("hide_landing_page_details", "1");
    calendlyUrl.searchParams.set("hide_gdpr_banner", "1");
    calendlyUrl.searchParams.set("hide_event_type_details", "1");

    return calendlyUrl.toString();
  }

  return (
    <>
      <Script
        type="text/javascript"
        src="https://assets.calendly.com/assets/external/widget.js"
        async
      />

      <div className="flex flex-col items-center gap-4">
        <h1 className="text-5xl font-bold">{title}</h1>

        <div
          className="rounded-md bg-[#272727] p-4 text-center text-2xl text-[#FFF0AF]"
          dangerouslySetInnerHTML={{
            __html: sanitize(message),
          }}
        />
      </div>

      <div className="flex w-full gap-6">
        <div className="aspect-[16/9] basis-[66%]">
          {videoUrl && (
            <iframe
              src={videoUrl}
              width="100%"
              style={{ aspectRatio: "16 / 9" }}
            />
          )}
        </div>

        {calendlyUrl && getCalendlyUrl(calendlyUrl) && (
          <div className="h-full basis-[33%]">
            <div
              className="calendly-inline-widget h-[423px] 2xl:h-[531px]"
              data-url={getCalendlyUrl(calendlyUrl)}
            />
          </div>
        )}
      </div>

      {meetingUrl && (
        <Link href={meetingUrl} target="_blank" rel="noopener noreferrer">
          <ChakraButton
            size="lg"
            variant="gradient"
            className="gap-3 px-10 text-2xl">
            <PhoneIcon className="mr-2 size-5" />
            Book a call
          </ChakraButton>
        </Link>
      )}
    </>
  );
}
