import { useJoinWorkspace } from "@/client/api/mutations/invitation";
import { useChangeCurrentWorkspace } from "@/client/api/mutations/workspace";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { AxiosError } from "axios";
import { ExternalLink } from "lucide-react";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import Loader from "../Loader";

interface Props {
  handleClose: () => void;
}

const JoinNewWorkspaceModal = ({ handleClose }: Props) => {
  const [invitationCode, setInvitationCode] = useState("");
  const [error, setError] = useState("");

  const { mutateAsync: joinWorkspace, isPending } = useJoinWorkspace();
  const { mutateAsync: changeCurrentWorkspace } = useChangeCurrentWorkspace();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const workspace = await joinWorkspace({ token: invitationCode });
      await changeCurrentWorkspace(workspace.id);
      toast.success("Joined workspace successfully!");

      handleClose();
    } catch (error) {
      if (error instanceof AxiosError && error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("An unknown error occurred. Please try again.");
      }
    }
  };

  return (
    <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
      <DialogHeader>
        <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
          Join Workspace
        </DialogTitle>
        <DialogDescription className="text-sm text-zinc-400">
          Join an existing workspace using your invitation code
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <label
          htmlFor="invitationCode"
          className="mb-2 mt-2 block text-sm font-medium text-zinc-300">
          Invitation Code
        </label>
        <input
          id="invitationCode"
          type="text"
          name="invitationCode"
          onChange={(e) => setInvitationCode(e.target.value)}
          placeholder="Enter code (e.g. abcde12345)"
          className="w-full rounded-md border border-zinc-800 bg-zinc-900/80 p-3 text-sm text-white transition-all focus:border-transparent focus:ring-0 focus:ring-teal-500/70"
        />
        {error && (
          <div className="mt-3 rounded-md border border-red-500/20 bg-red-500/10 p-3">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
        <p className="mt-2 text-xs text-zinc-500">
          Enter the invitation code you received from the workspace owner
        </p>
        <div className="mt-6 flex justify-end space-x-3">
          <button
            type="button"
            className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
            onClick={handleClose}>
            Cancel
          </button>
          <button className="flex items-center rounded-md bg-[#2563eb] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#1d4ed8]">
            <ExternalLink className="mr-2 h-5 w-5" />
            {isPending ? <Loader position="relative" /> : "Join Workspace"}
          </button>
        </div>
      </form>
    </DialogContent>
  );
};

export default JoinNewWorkspaceModal;
