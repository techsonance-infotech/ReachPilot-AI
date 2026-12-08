import { ExclamationCircleIcon } from "@heroicons/react/24/outline";
import { videoJobStatus } from "@reachpilot-ai/db";
import { Video } from "@/client/types/video";
import Link from "next/link";

export function VideoPreview({ video }: { video: Video }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-zinc-900">
      {video.status === videoJobStatus.Values.PROCESSING ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="mb-2 h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
          <div className="text-sm font-medium text-white/90">
            Generating video...
          </div>
          <div className="mt-1 text-xs text-white/60">
            This may take a few minutes
          </div>
        </div>
      ) : video.status === videoJobStatus.Values.ERROR ||
        video.status === videoJobStatus.Values.CANCELED ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="mb-2 flex items-center justify-center">
            <ExclamationCircleIcon className="h-10 w-10 text-red-500" />
          </div>
          <div className="text-sm font-medium text-white/90">
            {video.status === videoJobStatus.Values.ERROR
              ? "Video generation failed"
              : "Video generation canceled"}
          </div>
          <div className="mt-1 text-xs text-white/60">
            We've failed to crawl the contact's website
          </div>
        </div>
      ) : video.status === videoJobStatus.Values.SUCCESS &&
        video.gif_url &&
        video.landing_page_url ? (
        <Link href={video.landing_page_url} target="_blank">
          <img
            className="h-full w-full object-cover"
            src={video.gif_url}
            alt="Video Preview"
          />
        </Link>
      ) : null}
    </div>
  );
}
