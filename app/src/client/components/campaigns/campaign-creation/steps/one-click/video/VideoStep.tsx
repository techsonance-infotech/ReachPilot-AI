"use client";

import React, { useEffect } from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import {
  VideoForm,
  videoFormValues,
} from "@/client/components/campaigns/campaign-creation/steps/one-click/video/VideoForm";
import { VideoFormValues } from "@/client/components/campaigns/campaign-creation/steps/one-click/video/VideoForm";
import { VideoStatus } from "@/client/components/campaigns/campaign-creation/steps/one-click/video/VideoStatus";
import { Video } from "lucide-react";
import { Card, CardContent } from "@/client/components/ui/card";
import { useFormikWithContext } from "@/client/components/campaigns/campaign-creation/hooks/useFormikWithContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { toFormikValidationSchema } from "zod-formik-adapter";

export function VideoStep() {
  const {
    data: { campaign },
    mutations: { updateCampaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  const formik = useFormikWithContext<VideoFormValues>({
    initialValues: {
      introVideoUrl: campaign.intro_video_url ?? "",
      pitchVideoUrl: campaign.pitch_video_url ?? "",
      videoLandingPageId: campaign.video_landing_page_id ?? "",
      includeVideoGif: campaign.add_video_to_emails ?? [
        false,
        false,
        false,
        false,
      ],
    },
    validationSchema: toFormikValidationSchema(videoFormValues),
    onSubmit: async (values) => {
      await updateCampaign({
        id: campaign.id,
        intro_video_url: values.introVideoUrl || null,
        pitch_video_url: values.pitchVideoUrl || null,
        video_landing_page_id: values.videoLandingPageId || null,
        add_video_to_emails: values.includeVideoGif,
      });
    },
  });

  useEffect(() => {
    if (formik.dirty && formik.isValid) {
      const saveTimeout = setTimeout(() => {
        updateCampaign({
          id: campaign.id,
          intro_video_url: formik.values.introVideoUrl || null,
          pitch_video_url: formik.values.pitchVideoUrl || null,
          video_landing_page_id: formik.values.videoLandingPageId || null,
          add_video_to_emails: formik.values.includeVideoGif,
        });
      }, 500);

      return () => clearTimeout(saveTimeout);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values, campaign.id, formik.dirty, formik.isValid]);

  return (
    <div className="flex min-h-screen flex-col gap-14 bg-[#050507] p-6">
      <CampaignCreationHeader
        title="Personalized Video Emails"
        subtext="This is like a meeting before the meeting. Your prospects will be listening to your pitch, in your own way, even before they attend a meeting."
      />

      <Card className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-none p-0 shadow-xl">
        <CardContent className="relative flex flex-col gap-6 p-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))]"></div>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.02)_0%,transparent_60%)] opacity-30"></div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.01)_0%,transparent_100%)] opacity-10"></div>

          <div className="relative flex items-center justify-between text-xl font-medium">
            <div className="flex items-center">
              <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#171717] shadow-lg">
                <Video className="h-5 w-5 text-white" />
              </div>
              <span className="text-white">Video Emails</span>
            </div>
            <button
              type="button"
              className="flex items-center gap-2 rounded-md bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white">
              <Video className="h-4 w-4" />
              Watch Video Guide
            </button>
          </div>

          <VideoStatus />

          <VideoForm formik={formik} isViewOnly={isViewOnly} />
        </CardContent>
      </Card>
    </div>
  );
}
