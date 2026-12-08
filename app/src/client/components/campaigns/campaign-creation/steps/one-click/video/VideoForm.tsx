"use client";

import { Button } from "@/client/components/ui/button";
import { Form, FormikProps, FormikProvider } from "formik";
import { z } from "zod";
import {
  Mail,
  Video,
  AlertCircle,
  PlusCircle,
  Upload,
  Film,
  Zap,
  Eye,
  Hand,
  MessageCircle,
  Download,
} from "lucide-react";
import { Select } from "@/client/components/forms/components/Select";
import Link from "next/link";
import { FileUpload } from "@/client/components/forms/components/FileUpload";
import { MultiSelectBadge } from "@/client/components/forms/components/MultiSelectBadge";
import { useQuery } from "@tanstack/react-query";
import { videoLandingPageApi } from "@/client/api/query-keys/video-landing-page-settings";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";

const EMAIL_LABELS = [
  "First Email",
  "Second Email",
  "Third Email",
  "Fourth Email",
];

export const videoFormValues = z
  .object({
    pitchVideoUrl: z.string().url().optional(),
    introVideoUrl: z.string().url().optional(),
    videoLandingPageId: z.string().optional(),
    includeVideoGif: z.tuple([
      z.boolean(),
      z.boolean(),
      z.boolean(),
      z.boolean(),
    ]),
  })
  .superRefine((schema, context) => {
    const hasAnyVideoField =
      schema.pitchVideoUrl || schema.introVideoUrl || schema.videoLandingPageId;

    if (!hasAnyVideoField) {
      return;
    }

    if (!schema.pitchVideoUrl) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload a pitch video",
        path: ["pitchVideoUrl"],
      });
    }
    if (!schema.introVideoUrl) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload an intro video",
        path: ["introVideoUrl"],
      });
    }
    if (!schema.videoLandingPageId) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select a video landing page",
        path: ["videoLandingPageId"],
      });
    }
    if (schema.includeVideoGif.every((value) => value === false)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select at least one email to include the video in",
        path: ["includeVideoGif"],
      });
    }
  });

export type VideoFormValues = z.infer<typeof videoFormValues>;

export type VideoFormProps = {
  formik: FormikProps<VideoFormValues>;
  isViewOnly?: boolean;
};

const VideoUploadWrapper = ({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) => {
  const { data: videoPopUpData, refetch: refetchVideoPopUpData } = useQuery(
    featureCheckApi.check(["videoEmail"]),
  );

  const { open: openModal } = useCreditCheckModal({
    ...videoPopUpData,
  });

  const handleClick = async (e: React.MouseEvent) => {
    if (disabled) {
      return;
    }

    const { data: videoPopUpData } = await refetchVideoPopUpData();

    if (!videoPopUpData?.allowed) {
      e.preventDefault();
      e.stopPropagation();
      openModal(videoPopUpData);
      return;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) {
      return;
    }

    if (videoPopUpData?.allowed && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
      openModal();
      return;
    }
  };

  return (
    <div
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}>
      {children}
    </div>
  );
};

export function VideoForm({ formik, isViewOnly }: VideoFormProps) {
  const {
    mutations: { generateVideoPreview },
    loaders: { isGeneratingVideoPreview },
  } = useCampaignCreationContext();

  const { data, isLoading: isLoadingVideoLandingPages } = useQuery(
    videoLandingPageApi.all(),
  );

  const onClickPreviewVideoLandingPage = async () => {
    if (
      !formik.values.introVideoUrl ||
      !formik.values.pitchVideoUrl ||
      !formik.values.videoLandingPageId
    ) {
      return;
    }

    generateVideoPreview({
      intro_video_url: formik.values.introVideoUrl,
      pitch_video_url: formik.values.pitchVideoUrl,
      video_landing_page_id: formik.values.videoLandingPageId,
      add_video_to_emails: formik.values.includeVideoGif,
    });
  };

  return (
    <FormikProvider value={formik}>
      <Form>
        <div className="relative flex flex-col gap-6">
          <div className="relative overflow-hidden rounded-lg border border-zinc-800/60 bg-[radial-gradient(circle_at_10%_0%,rgba(25,25,30,0.9),rgba(12,12,16,0.95))] p-6 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.05)_0%,transparent_70%)] opacity-40"></div>

            <h3 className="mb-4 flex items-center text-lg font-medium">
              <Video className="mr-3 h-5 w-5 text-zinc-400" />
              <span className="text-white">Select a video landing page</span>
            </h3>

            <Select
              name="videoLandingPageId"
              placeholder="Select a landing page template"
              options={
                data?.data.map((videoLandingPage) => ({
                  label: videoLandingPage.name,
                  value: videoLandingPage.id,
                })) ?? []
              }
              isLoading={isLoadingVideoLandingPages}
              isClearable
              isDisabled={isViewOnly}
            />

            <p className="my-3 flex items-start text-sm font-light text-zinc-400">
              <AlertCircle className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-zinc-500" />
              <span>
                Your personalized videos will be displayed on this landing page
                when prospects click the GIF in your email.
              </span>
            </p>

            <Link href="/settings/video-landing-page/create">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="border-zinc-700 bg-zinc-800/80 text-sm text-zinc-300 hover:bg-zinc-700 hover:text-white"
                icon={<PlusCircle className="h-4 w-4" />}
                disabled={isViewOnly}>
                Create new landing page
              </Button>
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-zinc-800/60 bg-[radial-gradient(circle_at_90%_10%,rgba(25,25,30,0.9),rgba(12,12,16,0.95))] p-6 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.05)_0%,transparent_70%)] opacity-40"></div>

            <h3 className="mb-4 flex items-center text-lg font-medium">
              <Upload className="mr-3 h-5 w-5 text-zinc-400" />
              <span className="text-white">Upload your videos</span>
            </h3>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <VideoUploadWrapper disabled={isViewOnly}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Hand className="h-4 w-4" />
                      <span className="font-medium text-white">
                        Intro Video
                      </span>
                    </div>
                    <a
                      href="/videos/intro-video.mp4"
                      download="intro-video-example.mp4"
                      className="inline-flex items-center gap-1 text-sm text-white hover:text-zinc-300 hover:underline">
                      <Download className="h-3 w-3" />
                      Download example
                    </a>
                  </div>
                  <FileUpload
                    name="introVideoUrl"
                    icon={<Film className="h-4 w-4" />}
                    description="This should be a 5 second video of you saying 'Hi there', or 'I'm not a bot' while waving your hand."
                    subLabel="The video size should not be more than 100 MB"
                    accept="video/mp4"
                    buttonText="Select intro video"
                    maxSizeKB={100_000}
                    disabled={isViewOnly}
                  />
                </div>
              </VideoUploadWrapper>

              <VideoUploadWrapper disabled={isViewOnly}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      <span className="font-medium text-white">
                        Pitch Video
                      </span>
                    </div>
                    <a
                      href="/videos/pitch-video.mp4"
                      download="pitch-video-example.mp4"
                      className="inline-flex items-center gap-1 text-sm text-white hover:text-zinc-300 hover:underline">
                      <Download className="h-3 w-3" />
                      Download example
                    </a>
                  </div>
                  <FileUpload
                    name="pitchVideoUrl"
                    icon={<Film className="h-4 w-4" />}
                    description="This should be a 60-90 second product pitch video. Your face should be at the bottom right corner."
                    subLabel="The video size should not be more than 100 MB"
                    accept="video/mp4"
                    buttonText="Select pitch video"
                    maxSizeKB={100_000}
                    disabled={isViewOnly}
                  />
                </div>
              </VideoUploadWrapper>
            </div>

            <div className="mt-6 rounded-lg border border-zinc-700/30 bg-black/40 p-4">
              <div className="flex items-start">
                <Zap className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-400" />
                <div>
                  <h4 className="mb-1 font-medium text-white">How it works</h4>
                  <p className="text-sm text-zinc-400">
                    We'll combine your intro and pitch videos to create
                    personalized videos for each prospect. We'll also generate a
                    GIF from your intro video that will be inserted into your
                    emails. When prospects click on the GIF, they'll be taken to
                    the landing page you selected above.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-zinc-800/60 bg-[radial-gradient(circle_at_50%_0%,rgba(20,20,28,0.9),rgba(10,10,15,0.98))] p-6 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.05)_0%,transparent_70%)] opacity-40"></div>

            <h3 className="mb-4 flex items-center text-lg font-medium">
              <Mail className="mr-3 h-5 w-5 text-zinc-400" />
              <span className="text-white">
                Which emails should include the video GIF?
              </span>
            </h3>

            <MultiSelectBadge
              name="includeVideoGif"
              labels={EMAIL_LABELS}
              disabled={isViewOnly}
              format="array"
            />

            <p className="mt-3 flex items-start text-sm font-light text-zinc-400">
              <AlertCircle className="mr-2 mt-0.5 h-4 w-4 flex-shrink-0 text-zinc-500" />
              <span>
                Select which emails in your sequence will include this
                personalized video content.
              </span>
            </p>
            <div className="mt-4 rounded-lg border border-orange-500/30 bg-orange-500/10 p-4">
              <div className="flex items-start">
                <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-orange-400" />
                <div className="space-y-2">
                  <h4 className="font-medium text-orange-400">
                    Important: Custom Domain Setup
                  </h4>
                  <p className="text-sm leading-relaxed text-orange-300">
                    To ensure high deliverability, add all your mailboxes to
                    custom domains so that GIF and landing page URLs match the
                    sending domain instead of ReachPilot-AI's default.
                  </p>
                  <div className="rounded-md border border-orange-500/20 bg-orange-500/20 p-3">
                    <p className="mb-1 text-sm font-medium text-orange-200">
                      Example:
                    </p>
                    <p className="text-sm text-orange-300">
                      If you send from{" "}
                      <span className="font-mono text-orange-200">
                        john@yourcompany.com
                      </span>
                      , the default URL is{" "}
                      <span className="font-mono text-orange-200">
                        https://reachpilot.ai/landingpageurl
                      </span>
                      , but with custom domains it becomes{" "}
                      <span className="font-mono text-orange-200">
                        https://yourcompany.com/landingpageurl
                      </span>
                      .
                    </p>
                  </div>
                  <p className="text-sm text-orange-300">
                    Go to{" "}
                    <Link
                      href="/settings/custom-domains"
                      className="font-medium underline hover:text-orange-200">
                      Settings &gt; Custom Domains
                    </Link>{" "}
                    and follow the instructions and add all of your mailbox's
                    domains.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center pt-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Button
                      type="button"
                      className="flex w-auto items-center justify-center border border-zinc-800 bg-black px-10 py-3 font-medium text-white shadow-lg hover:bg-zinc-900"
                      isLoading={
                        isGeneratingVideoPreview || formik.isSubmitting
                      }
                      icon={<Eye className="mr-2 h-4 w-4" />}
                      disabled={
                        isViewOnly ||
                        !formik.values.introVideoUrl ||
                        !formik.values.pitchVideoUrl ||
                        !formik.values.videoLandingPageId
                      }
                      onClick={onClickPreviewVideoLandingPage}>
                      <span className="text-sm tracking-wide">
                        Preview video in the landing page
                      </span>
                    </Button>
                  </div>
                </TooltipTrigger>
                {!formik.values.videoLandingPageId ? (
                  <TooltipContent className="max-w-md bg-zinc-600 text-white">
                    Please Select a video landing page.
                  </TooltipContent>
                ) : !formik.values.introVideoUrl ? (
                  <TooltipContent className="max-w-md bg-zinc-600 text-white">
                    Please Upload a intro Video.
                  </TooltipContent>
                ) : (
                  !formik.values.pitchVideoUrl && (
                    <TooltipContent className="max-w-md bg-zinc-600 text-white">
                      Please Upload a Pitch Video.
                    </TooltipContent>
                  )
                )}
              </Tooltip>
            </TooltipProvider>
          </div>

          <button type="submit" className="hidden">
            Submit
          </button>
        </div>
      </Form>
    </FormikProvider>
  );
}
