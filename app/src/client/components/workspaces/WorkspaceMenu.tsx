"use client";

import React, {
  useState,
  ChangeEvent,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import {
  useChangeCurrentWorkspace,
  useCreateWorkspace,
} from "@/client/api/mutations/workspace";
import { WorkspaceWithRole } from "@reachpilot-ai/db";
import { FormikHelpers } from "formik";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { useJoinWorkspaceModal } from "../modals/workspaces/join-workspace/useJoinWorkspaceModal";
import { JoinWorkspaceFormSchema } from "../modals/workspaces/join-workspace/JoinWorkspaceModal";
import { useJoinWorkspace } from "@/client/api/mutations/invitation";
import { useRouter } from "next/navigation";
import { handleWorkspaceChanged } from "@/common/utils/localstorage";
import { PlusIcon } from "@heroicons/react/24/solid";
import { useRenameEntityModal } from "@/client/components/modals/rename/useRenameEntityModal";
import { RenameEntityFormSchema } from "@/client/components/modals/rename/RenameEntityModal";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { useHasCredits } from "@/client/hooks/useHasCredits";
import { ChevronDown, UserCircle2 } from "lucide-react";
import { Input } from "@/client/components/ui/input";
import DeleteWorkspaceModel from "./DeleteWorkspaceModel";
import Loader from "../Loader";
import { Badge } from "@/client/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import CreateNewWorkspaceModal from "@/client/components/common/CreateNewWorkspaceModal";
import JoinNewWorkspaceModal from "@/client/components/common/JoinNewWorkspaceModal";

export function WorkspaceMenu() {
  const [searchQuery, setSearchQuery] = useState("");
  const [removeWorkspaceCount, setRemoveWorkspaceCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  const {
    data: currentWorkspace,
    isLoading: isCurrentWorkspaceLoading,
    isFetching,
  } = useQuery(workspaceApi.current);
  const { data: workspaces } = useQuery(workspaceApi.myWorkspaces);
  const filteredWorkspaces = useMemo(() => {
    return searchQuery === ""
      ? (workspaces ?? [])
      : (workspaces?.filter(
          (workspace) =>
            workspace.id === currentWorkspace?.id ||
            workspace.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (workspace.owner_email &&
              workspace.owner_email
                .toLowerCase()
                .includes(searchQuery.toLowerCase())),
        ) ?? []);
  }, [searchQuery, workspaces, currentWorkspace?.id]);
  const {
    mutateAsync: changeCurrentWorkspace,
    isPending: isChangingCurrentWorkspace,
  } = useChangeCurrentWorkspace();
  const { mutateAsync: createWorkspace } = useCreateWorkspace();
  const { mutateAsync: joinWorkspace } = useJoinWorkspace();

  const { encodedKey, encodedYesValue, isChanged } = handleWorkspaceChanged();

  const { close } = useRenameEntityModal({
    onSubmit: onSubmitCreateWorkspace,
    modalHeader: "Create new workspace",
    nameInputProps: {
      placeholder: "My workspace",
      label: "Workspace name",
    },
    confirmButtonText: "Create",
  });

  const { close: closeJoinWorkspaceModal } = useJoinWorkspaceModal({
    onSubmit: onSubmitJoinWorkspace,
  });

  const onSelectWorkspace = async (workspace: WorkspaceWithRole) => {
    await changeCurrentWorkspace(workspace.id);
    if (encodedKey) {
      window.localStorage.setItem(encodedKey, encodedYesValue);
    }
    setIsOpen(false);
    router.push("/dashboard");
  };

  async function onSubmitCreateWorkspace(
    values: RenameEntityFormSchema,
    formik: FormikHelpers<RenameEntityFormSchema>,
  ) {
    try {
      const createdWorkspace = await createWorkspace(values.name);
      await changeCurrentWorkspace(createdWorkspace.id);

      toast.success("Workspace created successfully!");

      close();
      if (encodedKey) {
        window.localStorage.setItem(encodedKey, encodedYesValue);
      }
      router.push("/dashboard");
    } catch (error) {
      formik.setFieldError("error", (error as AxiosError).message);
    }
  }
  async function onSubmitJoinWorkspace(
    values: JoinWorkspaceFormSchema,
    formik: FormikHelpers<JoinWorkspaceFormSchema>,
  ) {
    try {
      const workspace = await joinWorkspace({ token: values.token });

      await changeCurrentWorkspace(workspace.id);

      toast.success("Joined workspace successfully!");
      closeJoinWorkspaceModal();
    } catch (error) {
      formik.setFieldError("error", (error as AxiosError).message);
    }
  }

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  const currentWorkspaceDetails = useMemo(() => {
    return filteredWorkspaces.find(
      (workspace) => workspace.id === currentWorkspace?.id,
    );
  }, [filteredWorkspaces, currentWorkspace?.id]);

  const { data: subscription } = useQuery(subscriptionApi.current);

  const { hasEnoughCredits, openCreditsModal } = useHasCredits({
    creditRequirements: [{ type: "workspace_credits", amount: 1 }],
  });

  useEffect(() => {
    if (
      workspaces &&
      workspaces?.length &&
      subscription &&
      subscription?.credits?.workspace_credits
    ) {
      setRemoveWorkspaceCount(0);
    }
  }, [workspaces, subscription]);

  const [isCreateWorkspace, setIsCreateWorkspace] = useState(false);
  const [isJoinWorkspace, setIsJoinWorkspace] = useState(false);

  return (
    <div className="px-3 pt-3">
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            setSearchQuery("");
          }
        }}>
        <DialogTrigger asChild>
          <div
            className={`group relative flex w-full items-center justify-between rounded-md border border-t border-solid border-[#27272a4d] bg-[#18181b66] p-3 transition-all hover:bg-zinc-800/50 ${isCurrentWorkspaceLoading ? "pointer-events-none" : "cursor-pointer"}`}>
            <div className="flex items-center">
              {isChangingCurrentWorkspace || (isFetching && isChanged) ? (
                <Loader />
              ) : (
                <>
                  <div className="overflow-hidden text-left">
                    <div className="flex items-center space-x-2 truncate">
                      <span className="overflow-x-hidden truncate text-sm font-medium text-white group-hover:text-white/90">
                        {currentWorkspace?.name
                          ? currentWorkspace?.name.length > 20
                            ? `${currentWorkspace?.name?.slice(0, 20)}...`
                            : currentWorkspace?.name
                          : "Loading workspace"}
                      </span>
                      {currentWorkspaceDetails?.role && (
                        <span className="inline-block rounded bg-zinc-800 px-1.5 py-0.5 text-xs font-medium text-zinc-300">
                          {currentWorkspaceDetails.role}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center text-xs text-zinc-400 group-hover:text-zinc-300">
                      {currentWorkspaceDetails?.owner_email && (
                        <>
                          <span className="max-w-[130px] truncate">
                            {currentWorkspaceDetails.owner_email}
                          </span>
                          <span className="ml-1.5 flex-shrink-0 text-zinc-500">
                            (Creator)
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
            <ChevronDown
              className={`h-4 min-w-4 text-zinc-400 transition-transform duration-200 group-hover:text-zinc-300`}
            />
          </div>
        </DialogTrigger>
        <DialogContent className="gap-0 bg-[#0f0f0f] p-0 sm:max-w-[568px]">
          <DialogHeader className="border-b border-zinc-800 p-5 pb-4">
            <DialogTitle>Select Workspace</DialogTitle>
            <DialogDescription className="flex items-center whitespace-nowrap">
              Switch between your workspaces
              {isFetching && isChanged ? <Loader size={25} /> : null}
            </DialogDescription>
          </DialogHeader>
          <div className="z-50 w-full border-[#ffffff14] bg-[#0f0f0f] sm:max-w-[560px]">
            <div className="border-b border-zinc-800 p-4">
              <Input
                type="text"
                placeholder="Search workspaces..."
                className="h-auto w-full rounded-md border border-[#ffffff14] bg-[#27272a80] px-3.5 py-2.5 text-sm text-white focus:!shadow-none"
                value={searchQuery}
                onChange={handleSearchChange}
                ref={inputRef}
              />
            </div>
            <div className="max-h-[230px] overflow-auto">
              {filteredWorkspaces.map((workspace) => {
                const isWorkspaceCurrent =
                  workspace.id === currentWorkspace?.id;

                return (
                  <div
                    key={`workspace-${workspace.id}`}
                    className={`flex items-center gap-0 border-b border-zinc-800/50 p-2.5 px-4 py-3 transition-colors hover:bg-zinc-800/20`}>
                    <div className="mr-2.5 flex h-6 w-6 items-center justify-center rounded bg-zinc-700">
                      <span className="text-xs font-semibold text-white">
                        {workspace?.name?.[0] ?? "..."}
                      </span>
                    </div>
                    <div className="mr-3 flex-1 overflow-hidden text-left">
                      <div className="flex items-center space-x-2 truncate">
                        <span className="line-clamp-1 truncate break-all text-sm font-medium text-white group-hover:text-white/90">
                          {workspace?.name?.length > 40
                            ? `${workspace?.name?.slice(0, 40)}...`
                            : (workspace?.name ?? "Loading workspace")}
                        </span>
                        {workspace.role && (
                          <span
                            className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${
                              workspace.role === "Owner"
                                ? "bg-blue-900/60 text-blue-300"
                                : workspace.role === "Manager"
                                  ? "bg-blue-900/60 text-blue-300"
                                  : "bg-zinc-800 text-zinc-300"
                            }`}>
                            {workspace.role}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center text-xs text-zinc-400 group-hover:text-zinc-300">
                        {workspace?.owner_email && (
                          <>
                            <span>{workspace.owner_email}</span>
                            <span className="ml-1.5 flex-shrink-0 text-zinc-500">
                              (Creator)
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <span
                      onClick={() => {
                        if (isWorkspaceCurrent || (isFetching && isChanged)) {
                          return;
                        }

                        if (
                          workspace.status !== "running" &&
                          !isWorkspaceCurrent &&
                          !hasEnoughCredits
                        ) {
                          openCreditsModal();
                          return;
                        }

                        onSelectWorkspace(workspace);
                      }}
                      className={`rounded-md border px-3 py-1 text-xs font-medium ${isWorkspaceCurrent ? "border-blue-800 bg-blue-900/30 uppercase text-blue-400" : "border-0 bg-zinc-700 hover:bg-zinc-600"} ${isFetching && isChanged ? "pointer-events-none" : "cursor-pointer"}`}>
                      {isWorkspaceCurrent ? "current" : "Switch"}
                    </span>
                    {workspace.status !== "running" && !isWorkspaceCurrent && (
                      <Badge
                        variant="destructive"
                        className="bg-[#ff939350] px-1 text-[#ef4444] hover:bg-[#ff939350]">
                        {workspace.status}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
            <DialogFooter className="flex items-center border-t border-zinc-800 p-4">
              <div
                className="flex flex-1 cursor-pointer items-center justify-center rounded-md bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
                onClick={() => {
                  if (isFetching && isChanged) {
                    return;
                  }

                  if (!hasEnoughCredits) {
                    openCreditsModal();
                    return;
                  }
                  setIsCreateWorkspace(true);
                }}>
                <PlusIcon className="mr-2 !h-4 !w-4" />
                Create New Workspace
              </div>
              <CreateNewWorkspaceModal
                isOpen={isCreateWorkspace}
                handleClose={() => {
                  setIsCreateWorkspace(false);
                  setIsOpen(false);
                }}
                isRedirect={true}
              />

              <Dialog open={isJoinWorkspace} onOpenChange={setIsJoinWorkspace}>
                <DialogTrigger asChild>
                  <div
                    className="flex flex-1 cursor-pointer items-center justify-center rounded-md bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
                    onClick={() => {
                      if (isFetching && isChanged) {
                        return;
                      }
                      setIsJoinWorkspace(true);
                    }}>
                    <UserCircle2 className="mr-2 !h-4 !w-4" />
                    Join Other's Workspace
                  </div>
                </DialogTrigger>
                <JoinNewWorkspaceModal
                  handleClose={() => {
                    setIsJoinWorkspace(false);
                    setIsOpen(false);
                  }}
                />
              </Dialog>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
      {workspaces &&
      workspaces?.length &&
      subscription &&
      removeWorkspaceCount >= 1 ? (
        <DeleteWorkspaceModel
          workspaces={workspaces}
          removeWorkspaceCount={removeWorkspaceCount}
          currentPlan={subscription}
        />
      ) : null}
    </div>
  );
}
