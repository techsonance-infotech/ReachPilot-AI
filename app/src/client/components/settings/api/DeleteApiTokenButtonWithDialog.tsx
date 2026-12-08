import { Trash } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../ui/alert-dialog";
import { Button } from "../../ui/button";
import { ApiTokenRow } from "@reachpilot-ai/db";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDeleteApiToken } from "@/client/api/mutations/api-token";

export const DeleteApiTokenButtonWithDialog = ({
  token,
}: {
  token: ApiTokenRow;
}) => {
  const [isOpen, setIsOpen] = useState<boolean>();
  const { mutateAsync: deleteToken, isPending: isDeletingToken } =
    useDeleteApiToken();

  const handleDeleteToken = async () => {
    await deleteToken(token.id);

    toast.success("Token deleted successfully");
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <div
          className="cursor-pointer rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-red-500"
          title="Delete token">
          <Trash className="h-4 w-4" />
        </div>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            token.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={handleDeleteToken}>
            {isDeletingToken ? "Deleting..." : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
