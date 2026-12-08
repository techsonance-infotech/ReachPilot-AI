"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/client/components/ui/dialog";
import { AxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import {
  useChangeCurrentWorkspace,
  useDeleteWorkspace,
  useRemoveAccessFromWorkspace,
  useUpdateUserRole,
} from "@/client/api/mutations/workspace";
import { FormikHelpers } from "formik";
import { invitationApi } from "@/client/api/query-keys/invitation";
import {
  InviteUserForm,
  InviteUserSchema,
} from "@/client/components/forms/workspaces/InviteUserForm";
import {
  useDeleteInvitation,
  useInviteUserToWorkspace,
  useJoinWorkspace,
  useResendInvitation,
  useUpdateInvitation,
} from "@/client/api/mutations/invitation";
import { InvitationRow, WorkspaceRole, workspaceRole } from "@reachpilot-ai/db";
import { WorkspaceUserRowWithRelationships } from "@reachpilot-ai/db";
import { useUser } from "@/client/hooks/useUser";
import { useJoinWorkspaceModal } from "@/client/components/modals/workspaces/join-workspace/useJoinWorkspaceModal";
import { JoinWorkspaceFormSchema } from "@/client/components/modals/workspaces/join-workspace/JoinWorkspaceModal";
import { useRouter, useSearchParams } from "next/navigation";
import { toName } from "@/common/utils/text/convert";
import {
  getLowerRolesThan,
  userHasHigherRoleThan,
} from "@/common/utils/workspaces/roles";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import DeleteExtraInvitedUsersModel from "../DeleteExtraInvitedUsersModel";
import { useHasCredits } from "@/client/hooks/useHasCredits";
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Mail,
  Plus,
  Trash2,
  UserCircle,
} from "lucide-react";
import MyWorkspaces from "../../workspaces/MyWorkspaces";
import CurrentWorkspace from "../../workspaces/CurrentWorkspace";
import WorkspaceMembersCont from "../../workspaces/WorkspaceMembersCont";
import Loader from "../../Loader";
import JoinNewWorkspaceModal from "../../common/JoinNewWorkspaceModal";
import CreateNewWorkspaceModal from "../../common/CreateNewWorkspaceModal";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { useCreditCheckModal } from "../../modals/credit-check/hooks/useCreditCheckModal";
import { FeatureCheckResponse } from "@/server/components/feature-check/database";
export function WorkspaceSettings() {
  const user = useUser();
  const router = useRouter();

  const { data: currentWorkspace } = useQuery(workspaceApi.current);
  const { data: invitations } = useQuery(invitationApi.all);
  const { data: workspaceUsers } = useQuery({
    ...workspaceApi.single(currentWorkspace?.id!)._ctx.users,
    enabled: !!currentWorkspace,
  });

  const { mutateAsync: inviteUser } = useInviteUserToWorkspace();
  const { mutateAsync: changeCurrentWorkspace } = useChangeCurrentWorkspace();
  const { mutateAsync: deleteInvitation, isPending: isDeletingInvitation } =
    useDeleteInvitation();
  const { mutateAsync: removeAccessFromWorkspace, isPending: isDeletingUser } =
    useRemoveAccessFromWorkspace();
  const { mutateAsync: joinWorkspace } = useJoinWorkspace();
  const { mutateAsync: resendInvitation } = useResendInvitation();
  const { mutateAsync: deleteWorkspace, isPending: isDeleteWorkspacePending } =
    useDeleteWorkspace();

  const [currentlyPendingResend, setCurrentlyPendingResend] = useState<
    string | null
  >(null);

  const params = useSearchParams();

  useEffect(() => {
    // If a token is present in the URL, open the join workspace modal with the token field prefilled
    const invitationToken = params?.get("code");

    if (invitationToken && !Array.isArray(invitationToken)) {
      openJoinWorkspaceModal({ initialValues: { token: invitationToken } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: subscription } = useQuery(subscriptionApi.current);

  // const {
  //   hasEnoughCredits: hasEnoughCreditsForWorkspace,
  //   openCreditsModal: openWorkspaceCreditsModal,
  // } = useHasCredits({
  //   creditRequirements: [{ type: "workspace_credits", amount: 1 }],
  // });

  const {
    hasEnoughCredits: hasEnoughCreditsForInvite,
    openCreditsModal: openInviteCreditsModal,
  } = useHasCredits({
    creditRequirements: [{ type: "seat_credits", amount: 1 }],
  });

  const { open: openJoinWorkspaceModal, close: closeJoinWorkspaceModal } =
    useJoinWorkspaceModal({
      onSubmit: onSubmitJoinWorkspace,
    });

  async function handleDeleteWorkspace() {
    try {
      await deleteWorkspace(currentWorkspace!.id);
      setConfirmDelete(false);
      toast.success("Workspace deleted!");
      router.push("");
    } catch (error) {
      toast.error((error as AxiosError).message);
    }
  }

  const { data, isLoading, refetch } = useQuery(
    featureCheckApi.check(["workspace_credits", "teamSeats"]),
  );
  const teamSeatFeatureData = data as Record<string, FeatureCheckResponse>;

  const { open: openModal } = useCreditCheckModal({
    ...teamSeatFeatureData?.workspace_credits,
  });

  function onClickCreateWorkspace() {
    // if (!hasEnoughCreditsForWorkspace) {
    //   openWorkspaceCreditsModal();
    //   return;
    // }

    if (!teamSeatFeatureData?.workspace_credits?.allowed) {
      openModal();
      return;
    }
    setIsOpen(true);
  }

  async function handleAddMember(
    values: InviteUserSchema,
    formik: FormikHelpers<InviteUserSchema>,
  ) {
    if (!hasEnoughCreditsForInvite) {
      openInviteCreditsModal();
      return;
    }

    try {
      await inviteUser({ email: values.email, role: values.role });

      formik.setFieldValue("email", "", false);

      toast.success("Invitation sent!");
    } catch (error) {
      formik.setFieldError("error", (error as AxiosError).message);
    }
  }

  async function handleDeleteInvitation(invitation: InvitationRow) {
    try {
      await deleteInvitation(invitation.id);

      toast.success("Invitation deleted!");
      setInvitationToCancel(null);
    } catch (_error) {
      toast.error("Error deleting invitation. Please try again");
    }
  }

  async function handleRemoveMemberAccess(
    user: WorkspaceUserRowWithRelationships,
  ) {
    try {
      await removeAccessFromWorkspace({
        userId: user.user_id,
        workspaceId: currentWorkspace!.id,
      });

      toast.success("Member removed!");
      setIsOpenDelete(false);
    } catch (_error) {
      toast.error("Error removing member from workspaces. Please try again");
    }
  }

  async function handleLeaveWorkspace(userId: string) {
    try {
      await removeAccessFromWorkspace({
        userId: userId,
        workspaceId: currentWorkspace!.id,
      });
      toast.success("You have successfully left the workspace!");
      window.location.reload();
    } catch (_error) {
      toast.error("Error for leaving workspaces. Please try again");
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

  async function onClickResendInvitation(invitation: InvitationRow) {
    try {
      await resendInvitation(invitation.id);

      toast.success("Invitation resent!");
    } catch (_error) {
      toast.error("Error resending invitation. Please try again");
    }
  }

  // TODO: create a better way to get current user role
  // Possibly by creating a backend endoint as /me
  const currentUserRole = workspaceUsers?.find(
    (workspaceUser) => workspaceUser.user_id === user.user?.id,
  )?.role;

  let workspaceOwnerName: string = "";

  if (workspaceUsers && workspaceUsers?.length) {
    const user = workspaceUsers.find(
      (user) => user.user_id === currentWorkspace?.owner_id,
    );

    if (user) {
      workspaceOwnerName = user?.user?.user_metadata?.name || "";
    }
  }

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenJoin, setIsOpenJoin] = useState(false);
  const [isOpenDelete, setIsOpenDelete] = useState(false);
  const [invitationToCancel, setInvitationToCancel] = useState<string | null>(
    null,
  );

  const { mutateAsync: updateUserRole } = useUpdateUserRole();

  const [isDeleteExtraUsersOpen, setIsDeleteExtraUsersOpen] = useState(false);
  const { mutateAsync: updateInvitation } = useUpdateInvitation();

  // Calculate total count of users that need to be deleted
  const totalCount = workspaceUsers
    ? workspaceUsers.length - (subscription?.credits?.seat_credits || 0)
    : 0;

  useEffect(() => {
    if (
      user &&
      workspaceUsers &&
      currentUserRole &&
      user.user?.id &&
      subscription &&
      currentUserRole === workspaceRole.Values.Owner &&
      !hasEnoughCreditsForInvite &&
      totalCount > 0 // Only show when there are actually users to delete
    ) {
      setIsDeleteExtraUsersOpen(true);
    } else {
      setIsDeleteExtraUsersOpen(false);
    }
  }, [
    user,
    workspaceUsers,
    currentUserRole,
    subscription,
    hasEnoughCreditsForInvite,
    totalCount, // Add totalCount to dependencies
  ]);

  async function onChangeWorkspaceRole(
    user: WorkspaceUserRowWithRelationships,
  ) {
    try {
      await updateUserRole({
        userId: user.user_id,
        workspaceId: currentWorkspace!.id,
        role: user.role,
      });
      toast.success("Role updated!");
    } catch (_error) {
      toast.error("Error updating role. Please try again");
    }
  }

  const lowerRoles = currentUserRole ? getLowerRolesThan(currentUserRole) : [];

  async function onChangeUpdateInvitationRole(invitation: InvitationRow) {
    await updateInvitation({
      id: invitation.id,
      role: invitation.role,
    });
    toast.success("Role updated!");
  }

  const handleCloseDeleteUserModel = () => {
    setIsDeleteExtraUsersOpen(false);
  };

  return (
    <>
      <div className="mx-auto w-full max-w-[1152px] px-12">
        <div className="mb-10 flex flex-wrap justify-end gap-4">
          <button
            disabled={isLoading}
            onClick={onClickCreateWorkspace}
            // onClick={() => setIsOpen(true)}
            className="flex h-11 items-center justify-center rounded-[8px] bg-[#2563eb] px-4 py-2 text-white hover:bg-[#1d4ed8]">
            <Plus className="mr-2 h-5 w-5" />
            Create New Workspace
          </button>

          <CreateNewWorkspaceModal
            isOpen={isOpen}
            handleClose={() => setIsOpen(false)}
          />

          <Dialog open={isOpenJoin} onOpenChange={setIsOpenJoin}>
            <DialogTrigger asChild>
              <button
                // onClick={() => {
                //   openJoinWorkspaceModal();
                // }}
                onClick={() => setIsOpenJoin(true)}
                className="flex h-11 items-center justify-center rounded-[8px] bg-zinc-800 px-4 py-2 text-white hover:bg-zinc-700">
                <ExternalLink className="mr-2 h-5 w-5" />
                Join Another Workspace
              </button>
            </DialogTrigger>
            <JoinNewWorkspaceModal handleClose={() => setIsOpenJoin(false)} />
          </Dialog>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {currentWorkspace && (
            <CurrentWorkspace currentWorkspace={currentWorkspace} />
          )}

          <WorkspaceMembersCont
            workspaceOwnerName={workspaceOwnerName}
            activeUsers={workspaceUsers?.length || 0}
          />
        </div>
        <div className="relative isolate z-20 mb-6 rounded-2xl border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5">
          <h3 className="mb-3 text-base font-medium text-white">Add Member</h3>
          {currentUserRole && (
            <InviteUserForm
              onSubmit={handleAddMember}
              currentUserRole={currentUserRole}
              popupModalData={teamSeatFeatureData?.teamSeats}
              refetchFeatureCheck={refetch}
            />
          )}
        </div>
        <div className="mb-6">
          <div className="relative isolate overflow-hidden rounded-2xl border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
            <h3 className="mb-3 text-base font-medium text-white">
              Workspace Members
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-800">
                <thead className="bg-gradient-to-b from-zinc-900/80 to-zinc-950/90">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      User
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Role
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 bg-zinc-900/20">
                  {!workspaceUsers || workspaceUsers.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-4 text-center">
                        No members added
                      </td>
                    </tr>
                  ) : (
                    workspaceUsers
                      .sort((a) => (a.user_id === user.user?.id ? -1 : 1))
                      .map((workspaceUser) => {
                        const isCurrentUser =
                          workspaceUser.user_id === user.user?.id;
                        const hasHigherRoleThanCurrentUser =
                          !isCurrentUser && currentUserRole
                            ? userHasHigherRoleThan({
                                currentUserRole,
                                otherUserRole: workspaceUser.role,
                              })
                            : false;

                        return (
                          <tr
                            key={workspaceUser.id}
                            className="bg-transparent transition-colors duration-150 hover:bg-zinc-800/10">
                            <td className="whitespace-nowrap px-6 py-4">
                              <div className="flex items-center">
                                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800">
                                  <UserCircle className="h-6 w-6 text-zinc-400" />
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-white">
                                    {toName(workspaceUser.user.user_metadata)}
                                  </div>
                                  <div className="text-sm text-zinc-400">
                                    {workspaceUser.user.email}
                                  </div>
                                  {isCurrentUser && (
                                    <span className="mt-1 inline-flex items-center rounded bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-300">
                                      You
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4">
                              {isCurrentUser ||
                              !hasHigherRoleThanCurrentUser ||
                              workspaceUser?.user_id ===
                                currentWorkspace?.owner_id ? (
                                <span className="text-[16px] text-white">
                                  {workspaceUser.role}
                                </span>
                              ) : (
                                <select
                                  value={workspaceUser.role}
                                  onChange={async (e) => {
                                    await onChangeWorkspaceRole({
                                      ...workspaceUser,
                                      role: e.target.value as WorkspaceRole,
                                    });
                                  }}
                                  className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-colors focus:border-white/30 focus:bg-zinc-800 focus:outline-none md:w-40">
                                  {lowerRoles.map((role) => (
                                    <option key={role} value={role}>
                                      {role}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                              {!isCurrentUser &&
                                hasHigherRoleThanCurrentUser &&
                                workspaceUser?.user_id !==
                                  currentWorkspace?.owner_id && (
                                  <div className="flex items-center justify-end gap-3">
                                    <Dialog
                                      open={isOpenDelete}
                                      onOpenChange={setIsOpenDelete}>
                                      <DialogTrigger asChild>
                                        <button
                                          className="inline-flex items-center rounded px-1.5 py-0.5 text-xs text-[#dc2626b3] transition-colors duration-150 hover:bg-[#dc26261a]"
                                          onClick={() => setIsOpenDelete(true)}>
                                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                                          <span>Delete</span>
                                        </button>
                                      </DialogTrigger>
                                      <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
                                        <DialogHeader>
                                          <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
                                            Delete workspace
                                          </DialogTitle>
                                          <DialogDescription className="text-sm text-zinc-400">
                                            All data related to the workspace
                                            will be deleted. This action cannot
                                            be reversed.
                                          </DialogDescription>
                                        </DialogHeader>
                                        <p className="text-md mt-2 text-white">
                                          Are you sure you want to delete{" "}
                                          <b>Workspace?</b>
                                        </p>
                                        <div className="mt-6 flex justify-end space-x-3">
                                          <button
                                            className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
                                            onClick={() =>
                                              setIsOpenDelete(false)
                                            }>
                                            Cancel
                                          </button>
                                          <button
                                            className="flex items-center rounded-md bg-red-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-red-700"
                                            disabled={isDeletingUser}
                                            onClick={() =>
                                              handleRemoveMemberAccess(
                                                workspaceUser,
                                              )
                                            }>
                                            {isDeletingUser ? (
                                              <Loader position="relative" />
                                            ) : (
                                              "Delete"
                                            )}
                                          </button>
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                  </div>
                                )}
                            </td>
                          </tr>
                        );
                      })
                  )}

                  {!invitations || invitations.length === 0
                    ? null
                    : invitations.map((invitation) => {
                        const hasHigherRoleThanCurrentUser = currentUserRole
                          ? userHasHigherRoleThan({
                              currentUserRole,
                              otherUserRole: invitation.role,
                            })
                          : false;

                        // Check if invitation is expired
                        const isExpired = invitation.expires_at
                          ? new Date(invitation.expires_at) <= new Date()
                          : false;

                        return (
                          <tr
                            key={invitation.id}
                            className="bg-zinc-900/30 transition-colors duration-150 hover:bg-zinc-800/10">
                            <td className="whitespace-nowrap px-6 py-4">
                              <div className="flex items-center">
                                <div
                                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                                    isExpired
                                      ? "bg-orange-900/30"
                                      : "bg-zinc-800"
                                  }`}>
                                  {isExpired ? (
                                    <AlertCircle className="h-5 w-5 text-orange-500" />
                                  ) : (
                                    <Clock className="h-5 w-5 text-zinc-500" />
                                  )}
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-zinc-300">
                                    {invitation.email}
                                  </div>
                                  <div className="mt-1 flex items-center text-xs text-zinc-500">
                                    <span>Invited by {workspaceOwnerName}</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4">
                              <div className="flex flex-col space-y-2">
                                {!hasHigherRoleThanCurrentUser ? (
                                  <span className="text-[16px] text-white">
                                    {invitation.role}
                                  </span>
                                ) : (
                                  <select
                                    value={invitation.role}
                                    onChange={async (e) => {
                                      await onChangeUpdateInvitationRole({
                                        ...invitation,
                                        role: e.target.value as WorkspaceRole,
                                      });
                                    }}
                                    disabled={isExpired}
                                    className={`w-full rounded-md border p-2.5 text-sm transition-colors focus:outline-none md:w-40 ${
                                      isExpired
                                        ? "cursor-not-allowed border-zinc-800 bg-zinc-800 text-zinc-500"
                                        : "border-zinc-800 bg-zinc-900 text-white focus:border-white/30 focus:bg-zinc-800"
                                    }`}>
                                    {lowerRoles.map((role) => (
                                      <option key={role} value={role}>
                                        {role}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                <div className="flex flex-col">
                                  <span
                                    className={
                                      isExpired
                                        ? "font-medium text-orange-500"
                                        : "text-zinc-400"
                                    }>
                                    {isExpired ? "Expired" : "Pending"}
                                  </span>
                                  {invitation.expires_at && (
                                    <span className="mt-1 text-xs text-zinc-500">
                                      {isExpired
                                        ? "Expired on:"
                                        : "Expires on:"}
                                      <br />
                                      {new Date(
                                        invitation.expires_at,
                                      ).toLocaleString(undefined, {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                        hour: "numeric",
                                        minute: "2-digit",
                                        timeZoneName: "short",
                                      })}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-3">
                                {hasHigherRoleThanCurrentUser && (
                                  <button
                                    onClick={async () => {
                                      try {
                                        setCurrentlyPendingResend(
                                          invitation.id,
                                        );
                                        await onClickResendInvitation(
                                          invitation,
                                        );
                                      } finally {
                                        setCurrentlyPendingResend(null);
                                      }
                                    }}
                                    className="inline-flex items-center text-[#60a5fa] transition-colors duration-150 hover:text-blue-600"
                                    disabled={
                                      currentlyPendingResend !== null &&
                                      currentlyPendingResend !== invitation.id
                                    }>
                                    <Mail className="mr-1 h-4 w-4" />
                                    {currentlyPendingResend ===
                                    invitation.id ? (
                                      <Loader size={20} position="relative" />
                                    ) : (
                                      <span>Resend</span>
                                    )}
                                  </button>
                                )}

                                {hasHigherRoleThanCurrentUser && (
                                  <Dialog
                                    open={invitationToCancel === invitation.id}
                                    onOpenChange={(open) =>
                                      setInvitationToCancel(
                                        open ? invitation.id : null,
                                      )
                                    }>
                                    <DialogTrigger asChild>
                                      <button
                                        className="ml-auto inline-flex items-center rounded px-1.5 py-0.5 text-xs text-[#f90b0bb3] transition-colors duration-150 hover:bg-[#dc26261a]"
                                        onClick={() =>
                                          setInvitationToCancel(invitation.id)
                                        }
                                        // onClick={() => {
                                        //   openDeleteInvitationModal({
                                        //     description: (
                                        //       <>
                                        //         Are you sure you want to cancel this
                                        //         invitation? <b>{invitation.email}</b>{" "}
                                        //         won't be able to join this workspace
                                        //         anymore.
                                        //       </>
                                        //     ),
                                        //     data: invitation,
                                        //   });
                                        // }}
                                      >
                                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                                        <span>Delete</span>
                                      </button>
                                    </DialogTrigger>
                                    <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
                                      <DialogHeader>
                                        <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
                                          Cancel Invitation
                                        </DialogTitle>
                                        <DialogDescription className="text-sm text-zinc-400">
                                          This action cannot be undone. The
                                          invited user will no longer be able to
                                          join this workspace.
                                        </DialogDescription>
                                      </DialogHeader>
                                      <p className="text-md mt-2 text-white">
                                        Are you sure you want to cancel this
                                        invitation? <b>{invitation.email}</b>{" "}
                                        won't be able to join this workspace
                                        anymore.
                                      </p>
                                      <div className="mt-6 flex justify-end space-x-3">
                                        <button
                                          className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
                                          onClick={() =>
                                            setInvitationToCancel(null)
                                          }>
                                          Cancel
                                        </button>
                                        <button
                                          className="flex items-center rounded-md bg-red-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-red-700"
                                          onClick={() =>
                                            handleDeleteInvitation(invitation)
                                          }
                                          disabled={isDeletingInvitation}>
                                          {isDeletingInvitation ? (
                                            <Loader position="relative" />
                                          ) : (
                                            "Cancel Invitation"
                                          )}
                                        </button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <MyWorkspaces currentWorkspaceId={currentWorkspace?.id} />

        {currentWorkspace !== undefined &&
        user !== null &&
        currentWorkspace.owner_id === user.user?.id ? (
          <div className="relative isolate overflow-hidden rounded-2xl border border-[#dc26261a] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
            <h3 className="mb-3 flex items-center text-base font-medium text-white">
              <AlertCircle className="mr-2 h-4 w-4 text-red-400" />
              Danger Zone
            </h3>
            <p className="mb-6 mt-2 text-sm text-zinc-400">
              Deleting a workspace is permanent and cannot be undone. All data
              associated with this workspace will be permanently deleted.
            </p>

            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center rounded-md border border-red-600/30 bg-transparent px-4 py-2 text-sm font-medium text-red-600/80 transition-all duration-200 ease-in-out hover:border-red-600/40 hover:bg-[#dc26261a] hover:shadow-md hover:shadow-red-600/15">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete this workspace
              </button>
            ) : (
              <div className="rounded-lg border border-red-500/20 bg-red-950/10 p-4">
                <p className="mb-4 text-white">
                  Are you sure you want to delete the workspace "
                  {currentWorkspace?.name}" ? This action cannot be undone.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      handleDeleteWorkspace();
                    }}
                    disabled={isDeleteWorkspacePending}
                    className="rounded-md bg-red-600 px-4 py-2 font-medium text-white transition-all duration-200 hover:bg-red-700">
                    {isDeleteWorkspacePending ? (
                      <Loader position="relative" size={20} />
                    ) : (
                      "Yes, Delete Workspace"
                    )}
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-md bg-zinc-800 px-4 py-2 font-medium text-white transition-all duration-200 hover:bg-zinc-700">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          currentWorkspace !== undefined &&
          user !== null && (
            <div className="relative isolate overflow-hidden rounded-2xl border border-[#dc26261a] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
              <h3 className="mb-3 flex items-center text-base font-medium text-white">
                <AlertCircle className="mr-2 h-4 w-4 text-red-400" />
                Danger Zone
              </h3>
              <p className="mb-6 mt-2 text-sm text-zinc-400">
                leaving a workspace is permanent and cannot be undone. All data
                associated with this workspace will be permanently deleted.
              </p>

              {!confirmLeave ? (
                <button
                  onClick={() => setConfirmLeave(true)}
                  className="inline-flex items-center rounded-md border border-red-600/30 bg-transparent px-4 py-2 text-sm font-medium text-red-600/80 transition-all duration-200 ease-in-out hover:border-red-600/40 hover:bg-[#dc26261a] hover:shadow-md hover:shadow-red-600/15">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Leave this workspace
                </button>
              ) : (
                <div className="rounded-lg border border-red-500/20 bg-red-950/10 p-4">
                  <p className="mb-4 text-white">
                    Are you sure you want to leave the workspace "
                    {currentWorkspace?.name}" ? This action cannot be undone.
                  </p>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => {
                        handleLeaveWorkspace(user.user?.id || "");
                      }}
                      disabled={isDeletingUser}
                      className="rounded-md bg-red-600 px-4 py-2 font-medium text-white transition-all duration-200 hover:bg-red-700">
                      {isDeletingUser ? (
                        <Loader position="relative" size={20} />
                      ) : (
                        "Yes, Leave Workspace"
                      )}
                    </button>
                    <button
                      onClick={() => setConfirmLeave(false)}
                      className="rounded-md bg-zinc-800 px-4 py-2 font-medium text-white transition-all duration-200 hover:bg-zinc-700">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </div>

      {user &&
        workspaceUsers &&
        currentUserRole &&
        user.user?.id &&
        subscription &&
        currentUserRole === workspaceRole.Values.Owner &&
        !hasEnoughCreditsForInvite &&
        totalCount > 0 && (
          <Dialog
            open={isDeleteExtraUsersOpen}
            onOpenChange={setIsDeleteExtraUsersOpen}>
            <DeleteExtraInvitedUsersModel
              close={handleCloseDeleteUserModel}
              workspaceUsers={workspaceUsers}
              user_id={user.user?.id}
              currentUserRole={currentUserRole}
              currentWorkspace={currentWorkspace}
              currentPlan={subscription}
            />
          </Dialog>
        )}

      {/* {user &&
        workspaceUsers &&
        currentUserRole &&
        user.user?.id &&
        subscription &&
        currentUserRole === workspaceRole.Values.Owner &&
        !hasEnoughCreditsForInvite && (
          <DeleteExtraInvitedUsersModel
            close={handleCloseDeleteUserModel}
            workspaceUsers={workspaceUsers}
            user_id={user.user?.id}
            currentUserRole={currentUserRole}
            currentWorkspace={currentWorkspace}
            currentPlan={subscription}
          />
        )} */}
    </>
  );
}
