import { WorkspaceRow } from "@reachpilot-ai/db";
import { Copy, Edit } from "lucide-react";
import toast from "react-hot-toast";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { useUpdateWorkspace } from "@/client/api/mutations/workspace";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Button } from "../ui/button";

type Props = {
  currentWorkspace: WorkspaceRow;
};

const CurrentWorkspace = ({ currentWorkspace }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(currentWorkspace?.name || "");
  const [error, setError] = useState("");

  const { mutateAsync: updateWorkspace, isPending } = useUpdateWorkspace();

  const validateWorkspaceName = (value: string) => {
    if (!value.trim()) {
      return "Workspace name is required";
    }
    if (value.includes("  ")) {
      return "Multiple spaces are not allowed";
    }
    if (!/^[a-zA-Z]/.test(value)) {
      return "First character must be a letter";
    }
    return "";
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    setError(validateWorkspaceName(value));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationError = validateWorkspaceName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await updateWorkspace({ workspaceId: currentWorkspace.id, name });
      toast.success("Workspace name updated successfully!");
      setIsOpen(false);
    } catch (error) {
      setError((error as Error).message);
    }
  };

  const handleCancel = (): boolean => {
    setName(currentWorkspace?.name ?? "");
    setError("");
    setIsOpen(false);
    return false;
  };

  return (
    <>
      <div className="relative isolate max-w-full overflow-hidden rounded-2xl border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)] transition-all duration-300 ease-in-out">
        <h3 className="mb-2 text-sm font-medium text-zinc-300">
          Current Workspace
        </h3>
        <p className="mb-3 text-xl font-bold text-white">
          {currentWorkspace?.name}{" "}
          <Button size="icon" variant="ghost" onClick={() => setIsOpen(true)}>
            <Edit className="h-4 w-4" />
          </Button>
        </p>
        <div className="mt-3 border-t border-zinc-800/50 pt-3">
          <p className="mb-1 text-xs text-zinc-400">Workspace ID</p>
          <div className="flex items-center">
            <div className="mr-2 flex-1 truncate rounded-md border border-zinc-800/50 bg-zinc-900/70 px-2 py-1 font-mono text-xs text-zinc-400">
              {currentWorkspace?.id}{" "}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  currentWorkspace?.id.toString() || "",
                );
                toast.success("Copied!", {
                  id: currentWorkspace?.id.toString(),
                });
              }}
              className="flex items-center rounded-md bg-zinc-900/70 px-2 py-1 text-xs text-white transition-colors hover:bg-zinc-800/70">
              <Copy className="mr-1 h-3 w-3" />
              Copy
            </button>
          </div>
        </div>
      </div>

      <Dialog open={isOpen} onOpenChange={handleCancel}>
        <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
              Edit Workspace Name
            </DialogTitle>
            <DialogDescription />
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <label
              htmlFor="workspaceName"
              className="mb-2 mt-2 block text-sm font-medium text-zinc-300">
              Workspace Name
            </label>
            <input
              id="workspaceName"
              type="text"
              name="workspaceName"
              onChange={handleNameChange}
              value={name}
              placeholder="My Workspace"
              className="w-full rounded-md border border-zinc-800 bg-zinc-900/80 p-3 text-sm text-white transition-all focus:border-transparent focus:ring-0 focus:ring-teal-500/70"
            />
            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
                onClick={() => {
                  handleCancel();
                }}>
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center rounded-md bg-[#2563eb] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#1d4ed8]"
                disabled={!name.trim() || isPending || !!error}>
                {isPending ? "Updating..." : "Update Workspace"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CurrentWorkspace;
