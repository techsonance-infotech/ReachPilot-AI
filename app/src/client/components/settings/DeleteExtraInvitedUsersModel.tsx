import { toName } from "@/common/utils/text/convert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import { X } from "lucide-react";
import { WorkspaceRow, WorkspaceUserRowWithRelationships } from "@reachpilot-ai/db";
// import OutlineButton from "../common/OutlineButton";
import { userHasHigherRoleThan } from "@/common/utils/workspaces/roles";
import toast from "react-hot-toast";
import { useRemoveAccessFromWorkspace } from "@/client/api/mutations/workspace";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { useQueryClient } from "@tanstack/react-query";
import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { useState } from "react";
import Loader from "../Loader";

type Props = {
  close: () => void;
  workspaceUsers: WorkspaceUserRowWithRelationships[];
  user_id: string;
  currentUserRole: "Owner" | "Manager" | "Viewer";
  currentWorkspace?: WorkspaceRow;
  currentPlan: SubscriptionWithUsage;
};

const DeleteExtraInvitedUsersModel = ({
  close,
  workspaceUsers,
  user_id,
  currentUserRole,
  currentWorkspace,
  currentPlan,
}: Props) => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);

  const { mutateAsync: removeAccessFromWorkspace, isPending } =
    useRemoveAccessFromWorkspace();

  async function handleRemoveMemberAccess(
    user: WorkspaceUserRowWithRelationships,
  ) {
    try {
      await removeAccessFromWorkspace({
        userId: user.user_id,
        workspaceId: currentWorkspace!.id,
      });
      queryClient.invalidateQueries(subscriptionApi.current);
      toast.success("Member removed!");
      setIsOpen(false);
      // Close the main modal after successful removal
      close();
    } catch (_error) {
      toast.error("Error removing member from workspaces. Please try again");
    }
  }

  const totalCount = workspaceUsers.length - currentPlan?.credits?.seat_credits;

  // Don't render anything if there are no users to delete
  if (totalCount <= 0) {
    return null;
  }

  return (
    <DialogContent className="mx-auto w-full max-w-[550px] overflow-hidden rounded-[16px] border border-[rgba(255,255,255,0.05)] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
      <DialogHeader className="relative">
        <DialogTitle className="text-gradient mb-2 text-2xl font-bold">
          Delete seats before they can continue
        </DialogTitle>
        <button
          onClick={close}
          className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
      </DialogHeader>
      <div>
        <div className="mb-4">
          <p className="mb-2 block text-sm font-medium text-zinc-300">
            Current Plan :{" "}
            <b className="text-yellow-400">
              {currentPlan?.pricing_plan?.plan_name}
            </b>
          </p>
          <p className="mb-2 block text-sm font-medium text-zinc-300">
            Based on the current plan you can invite only{" "}
            <b className="text-yellow-400">
              {currentPlan?.credits?.seat_credits} Users
            </b>
          </p>
          <p className="mb-2 block text-sm font-medium text-zinc-300">
            You have to delete{" "}
            <span>
              <b className="text-red-400">
                {totalCount} {totalCount > 1 ? "users" : "user"}
              </b>
            </span>{" "}
            to continue
          </p>
        </div>
        <div className="custom-scrollbar max-h-[calc(100vh-310px)] overflow-y-auto">
          {workspaceUsers &&
            workspaceUsers
              .sort((a) => (a.user_id === user_id ? -1 : 1))
              .map((workspaceUser, index) => {
                const isCurrentUser = workspaceUser.user_id === user_id;
                const hasHigherRoleThanCurrentUser =
                  !isCurrentUser && currentUserRole
                    ? userHasHigherRoleThan({
                        currentUserRole,
                        otherUserRole: workspaceUser.role,
                      })
                    : false;

                return (
                  <div
                    key={index}
                    className="mb-2 flex items-center rounded-lg border border-solid border-zinc-700 p-3 text-zinc-300">
                    <h6>
                      {" "}
                      {toName(workspaceUser.user.user_metadata)} (
                      {workspaceUser.user.email})
                    </h6>
                    <div className="ml-auto">
                      {isCurrentUser && (
                        <div className="rounded-sm bg-blue-300 px-2 py-1 text-[12px] font-bold leading-3 text-blue-600">
                          ME
                        </div>
                      )}

                      {!isCurrentUser &&
                        hasHigherRoleThanCurrentUser &&
                        workspaceUser?.user_id !==
                          currentWorkspace?.owner_id && (
                          <Dialog open={isOpen} onOpenChange={setIsOpen}>
                            <DialogTrigger asChild>
                              <button
                                className="inline-flex items-center rounded-md border border-[rgba(220,38,38,0.3)] bg-transparent px-4 py-1 text-sm font-medium text-[rgba(220,38,38,0.8)] transition-all duration-200 ease-in-out hover:border hover:border-[rgba(220,38,38,0.4)] hover:bg-[rgba(220,38,38,0.1)] hover:text-[rgba(220,38,38,0.9)] hover:shadow-[0_2px_10px_rgba(220,38,38,0.15)]"
                                onClick={() => setIsOpen(true)}>
                                Delete
                              </button>
                            </DialogTrigger>
                            <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
                              <DialogHeader>
                                <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
                                  Delete Team Member
                                </DialogTitle>
                              </DialogHeader>

                              <p className="mt-2 text-xs text-zinc-500">
                                Choose a name that describes your team or
                                organization
                              </p>
                              <div className="mt-6 flex justify-end space-x-3">
                                <button
                                  className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
                                  onClick={() => setIsOpen(false)}>
                                  Cancel
                                </button>

                                <button
                                  className="flex items-center rounded-md bg-[#2563eb] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#1d4ed8]"
                                  disabled={isPending}
                                  onClick={() =>
                                    handleRemoveMemberAccess(workspaceUser)
                                  }>
                                  {isPending ? (
                                    <Loader position="relative" />
                                  ) : (
                                    "Delete"
                                  )}
                                </button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </DialogContent>
  );
};

export default DeleteExtraInvitedUsersModel;
