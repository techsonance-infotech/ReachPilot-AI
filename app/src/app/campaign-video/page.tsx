"use client";

import { use } from "react";

import { ChakraButton } from "@/client/components/ui/chakra-button";
import { Text } from "@/client/components/ui/text";
import { RouteParameters } from "@/types";
import { PhoneIcon } from "@heroicons/react/24/solid";
import Script from "next/script";
import sanitize from "sanitize-html";

type CampaignVideoRouteParameters = RouteParameters<
  never,
  | "person_name"
  | "custom_message"
  | "video_url"
  | "embed_url"
  | "call_to_action_text"
  | "call_to_action_url"
  | "primary_button_color"
  | "title"
  | "logo_image"
>;

export default function CampaignVideo(props: CampaignVideoRouteParameters) {
  const searchParams = use(props.searchParams);
  const personName = searchParams.person_name;
  const title = searchParams.title || (
    <>
      Video for <Text className="inline text-[#FFD41C]">{personName}</Text>
    </>
  );
  const message = searchParams.custom_message || `Message for ${personName}`;
  const videoUrl = searchParams.video_url;
  const embedUrl = searchParams.embed_url;
  const callToActionText = searchParams.call_to_action_text;
  const callToActionUrl = searchParams.call_to_action_url;
  const buttonColor = searchParams.primary_button_color;
  const customerLogoUrl = searchParams.logo_image;

  function isCalendlyUrl(url: string) {
    return url.includes("calendly.com");
  }

  function getCalendlyUrl(url: string) {
    const calendlyUrl = new URL(url);
    if (!isCalendlyUrl(url)) {
      return url;
    }

    calendlyUrl.search = "";
    calendlyUrl.searchParams.set("hide_landing_page_details", "1");
    calendlyUrl.searchParams.set("hide_gdpr_banner", "1");
    calendlyUrl.searchParams.set("hide_event_type_details", "1");

    return calendlyUrl.toString();
  }

  return (
    <>
      {isCalendlyUrl(embedUrl) && (
        <Script
          type="text/javascript"
          src="https://assets.calendly.com/assets/external/widget.js"
          async
        />
      )}

      {customerLogoUrl && (
        <div className="absolute left-4 top-4">
          <img
            src={customerLogoUrl}
            alt="Customer Logo"
            width={150}
            height={100}
            className="object-contain"
          />
        </div>
      )}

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
          <video
            src={videoUrl}
            controls
            width="100%"
            style={{ aspectRatio: "16 / 9" }}
          />
        </div>

        {embedUrl && getCalendlyUrl(embedUrl) && (
          <div className="h-full basis-[33%]">
            {isCalendlyUrl(embedUrl) ? (
              <div
                className="calendly-inline-widget h-[423px] 2xl:h-[531px]"
                data-url={getCalendlyUrl(embedUrl)}
              />
            ) : (
              <iframe
                className="calendly-inline-widget h-[423px] 2xl:h-[531px]"
                src={embedUrl}
                width="100%"
                height="100%"
              />
            )}
          </div>
        )}
      </div>

      {callToActionUrl && (
        <a href={callToActionUrl} target="_blank" rel="noopener noreferrer">
          <ChakraButton
            size="lg"
            variant="gradient"
            className="gap-3 px-10 text-2xl"
            style={{ background: buttonColor }}>
            <PhoneIcon className="mr-2 size-5" />
            {callToActionText}
          </ChakraButton>
        </a>
      )}
    </>
  );
}
