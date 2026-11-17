import { BorderShine } from "@/client/components/common/BorderShine";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import {
  Dialog,
  DialogHeader,
  DialogContent,
} from "@/client/components/ui/dialog";
import { Link } from "@/client/components/ui/link";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";

export type ScreenshotModalProps = {
  url: string;
  title?: string;
};

export function ScreenshotModal({
  url,
  title = "Screenshot",
}: ScreenshotModalProps) {
  const { close } = useModal();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}>
      <DialogContent className="max-h-[90dvh] max-w-[80dvw] overflow-y-auto">
        <DialogHeader>{title}</DialogHeader>
        <BorderShine />

        <div className="p-6">
          <div className="flex flex-col gap-4">
            <Link
              className="flex w-fit items-center gap-1.5 self-end"
              href={url}
              target="_blank"
              rel="noopener noreferrer">
              Open image in new tab{" "}
              <ArrowTopRightOnSquareIcon className="size-5" />
            </Link>
            <img src={url} alt="screenshot" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
