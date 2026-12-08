import {
  useChangeCurrentWorkspace,
  useCreateWorkspace,
} from "@/client/api/mutations/workspace";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { AxiosError } from "axios";
import { Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import Loader from "../Loader";
import { handleWorkspaceChanged } from "@/common/utils/localstorage";
import { useRouter } from "next/navigation";

interface Props {
  isOpen: boolean;
  handleClose: () => void;
  isRedirect?: boolean;
}

const CreateNewWorkspaceModal = ({
  isOpen,
  handleClose,
  isRedirect,
}: Props) => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const { encodedKey, encodedYesValue } = handleWorkspaceChanged();

  const router = useRouter();

  const { mutateAsync: createWorkspace, isPending } = useCreateWorkspace();
  const { mutateAsync: changeCurrentWorkspace } = useChangeCurrentWorkspace();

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationError = validateWorkspaceName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const createdWorkspace = await createWorkspace(name);
      await changeCurrentWorkspace(createdWorkspace.id);
      toast.success("Workspace created successfully!");
      handleClose();

      if (isRedirect) {
        if (encodedKey) {
          window.localStorage.setItem(encodedKey, encodedYesValue);
        }
        router.push("/dashboard");
      }
    } catch (error) {
      setError((error as AxiosError).message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
            Create New Workspace
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-400">
            Create a new workspace to collaborate with your team
          </DialogDescription>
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
            placeholder="My New Workspace"
            className="w-full rounded-md border border-zinc-800 bg-zinc-900/80 p-3 text-sm text-white transition-all focus:border-transparent focus:ring-0 focus:ring-teal-500/70"
          />
          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          <p className="mt-2 text-xs text-zinc-500">
            Choose a name that describes your team or organization
          </p>
          <div className="mt-6 flex justify-end space-x-3">
            <DialogClose asChild>
              <button
                className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
                onClick={handleClose}>
                Cancel
              </button>
            </DialogClose>
            <button
              className="flex items-center rounded-md bg-[#2563eb] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#1d4ed8]"
              disabled={!name.trim() || isPending || !!error}>
              <Plus className="mr-2 h-5 w-5" />
              {isPending ? <Loader position="relative" /> : "Create Workspace"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateNewWorkspaceModal;
