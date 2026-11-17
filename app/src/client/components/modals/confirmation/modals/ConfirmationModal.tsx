import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { ReactNode, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";
import { Button } from "@/client/components/ui/button";
import { AlertCircle } from "lucide-react";

export type ConfirmationModalVariant = "primary" | "danger" | "success";
export type ConfirmationCloseMode = "onStartConfirm" | "onEndConfirm" | "never";

export type ConfirmationModalProps<T = never> = {
  onConfirm?: (data: T) => void | Promise<void>;
  onCancel?: T extends never ? () => void : (data: T) => void;
  hideCancelButton?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  cancelButtonText?: string;
  confirmButtonText?: string;
  variant?: ConfirmationModalVariant;
  data?: T;
  confirmationCloseMode?: ConfirmationCloseMode;
};

export function ConfirmationModal<T = never>({
  title = "Are you sure?",
  description,
  onCancel,
  hideCancelButton = false,
  onConfirm,
  cancelButtonText = "Cancel",
  confirmButtonText = "Confirm",
  variant = "primary",
  data,
  confirmationCloseMode = "onEndConfirm",
}: ConfirmationModalProps<T>) {
  const { close } = useModal();
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onClickConfirm() {
    setIsPending(true);
    setErrorMessage(null);

    try {
      if (confirmationCloseMode === "onStartConfirm") {
        close();
      }
      await onConfirm?.(data as T);
      if (confirmationCloseMode === "onEndConfirm") {
        close();
      }
    } catch (error) {
      if (typeof error === "string") {
        setErrorMessage(error);
      }
    } finally {
      setIsPending(false);
    }
  }

  async function onClickCancel() {
    onCancel?.(data as T);
    close();
  }

  return (
    <AlertDialog open={true} onOpenChange={() => close()}>
      <AlertDialogContent className="border border-zinc-800 bg-zinc-900">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-zinc-400">
            {description || "Please confirm this action to proceed."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMessage && (
          <div className="my-2 flex items-center gap-2 rounded-md border border-red-500/20 bg-red-500/10 p-3 text-red-400">
            <AlertCircle className="h-5 w-5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <AlertDialogFooter>
          {!hideCancelButton && (
            <AlertDialogCancel
              onClick={onClickCancel}
              disabled={isPending}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
              {cancelButtonText}
            </AlertDialogCancel>
          )}
          <Button
            onClick={onClickConfirm}
            disabled={isPending}
            className={`${
              variant === "danger"
                ? "border-red-500/50 bg-red-500/10 hover:bg-red-500 hover:text-white"
                : variant === "success"
                  ? "border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white"
                  : "border-blue-500/50 bg-blue-500/10 hover:bg-blue-500 hover:text-white"
            } ${isPending ? "opacity-70" : ""}`}>
            {isPending ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-700 border-t-white"></div>
                {confirmButtonText}
              </div>
            ) : (
              confirmButtonText
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
