"use client";

import { WorkspaceRow } from "@reachpilot-ai/db";
import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { useConfirmationModal } from "../modals/confirmation/hooks/useConfirmationModal";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { useDeleteWorkspace } from "@/client/api/mutations/workspace";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";

type Props = {
  workspaces: WorkspaceRow[];
  removeWorkspaceCount: number;
  currentPlan: SubscriptionWithUsage;
};

type WorkspaceType = {
  id: string;
  name: string;
};

const DeleteWorkspaceModel = ({
  workspaces,
  removeWorkspaceCount,
  currentPlan,
}: Props) => {
  const { mutateAsync: deleteWorkspace } = useDeleteWorkspace();
  const [workspace, setWorkspace] = useState<WorkspaceType>({
    id: "",
    name: "",
  });
  const [loading, setLoading] = useState(false);

  const { open: openDeleteWorkspaceModal } = useConfirmationModal({
    title: "Delete workspace",
    variant: "danger",
    confirmButtonText: "Delete",
    onConfirm: handleDeleteWorkspace,
  });

  async function handleDeleteWorkspace() {
    try {
      setLoading(true);
      await deleteWorkspace(workspace.id);

      toast.success("Workspace deleted!");
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error((error as AxiosError).message);
    }
  }

  useEffect(() => {
    if (workspace?.id) {
      openDeleteWorkspaceModal({
        description: (
          <>
            Are you sure you want to delete <b>{workspace?.name}</b>?
          </>
        ),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace]);

  return (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete workspace to continue</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col pt-6">
          <div className="mb-4">
            <div className="flex">
              <p>
                Current Plan :{" "}
                <span className="text-yellow-400">
                  <b>{currentPlan?.pricing_plan?.plan_name}</b>
                </span>
              </p>
            </div>
            <div className="mb-2 mt-2 flex">
              <p>
                Based on the current plan you can create only{" "}
                <span>
                  <b className="text-yellow-400">
                    {currentPlan?.credits?.workspace_credits} workspace
                  </b>
                </span>
              </p>
            </div>
            <p>
              You have to delete{" "}
              <span>
                <b className="text-red-400">{removeWorkspaceCount} workspace</b>
              </span>{" "}
              to continue
            </p>
          </div>
          {workspaces &&
            workspaces?.length &&
            workspaces.map((item, index) => {
              return (
                <div
                  key={index}
                  className="mb-2 flex items-center justify-between rounded-lg border py-2 pl-4 pr-2">
                  <p className="font-semibold">{item?.name}</p>

                  <div className="flex gap-20">
                    <>
                      <Button
                        onClick={() =>
                          setWorkspace({ id: item?.id, name: item?.name })
                        }
                        disabled={loading}
                        variant="destructive">
                        Delete
                      </Button>
                    </>
                  </div>
                </div>
              );
            })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteWorkspaceModel;
