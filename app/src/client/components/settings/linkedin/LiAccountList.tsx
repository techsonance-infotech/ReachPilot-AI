import React from "react";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "../../ui/button";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import {
  useDeleteLinkedinAccount,
  useDeleteLinkedinUser,
  usePauseLinkedInCampaign,
} from "@/client/api/mutations/linkedin";
import { Table } from "../../common/Table";
import toast from "react-hot-toast";
import Link from "next/link";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { useSenderPersonaLinkedModal } from "../../modals/linkedin-integration/useSenderPersonaLinkedModal";
import {
  UserIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ClockIcon,
  ShieldCheckIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { SquarePenIcon, Trash2 } from "lucide-react";
import { DeleteLinkedinAccountAlertDialog } from "./DeleteLinkedinAccountAlertDialog";
import { LinkedinAccountRow } from "@reachpilot-ai/db";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { AxiosError } from "axios";
import { Spinner } from "../../ui/spinner";
import { LinkedInCampaignStatus } from "@/types/linkedin";

type props = {
  userId: string;
  current_workspace_id: string;
};

// Helper function to get status styling
const getStatusConfig = (status: string) => {
  switch (status) {
    case "active":
      return {
        icon: CheckCircleIcon,
        textColor: "text-blue-200",
        iconColor: "text-blue-200",
        bgClass: "bg-transparent",
        borderColor: "border-blue-500/20",
        label: "Active",
      };
    case "Re-login":
      return {
        icon: ArrowPathIcon,
        textColor: "text-white group-hover:text-red-50",
        iconColor: "text-white",
        bgClass: "bg-red-600/30",
        borderColor: "border-red-500/60",
        label: "Reconnect",
        isLink: true,
      };
    case "suspended":
      return {
        icon: XCircleIcon,
        textColor: "text-red-200",
        iconColor: "text-red-200",
        bgClass: "bg-red-600/10",
        borderColor: "border-red-500",
        label: "Suspended",
      };
    case "Login pending":
      return {
        icon: ClockIcon,
        textColor: "text-yellow-200",
        iconColor: "text-yellow-200",
        bgClass: "bg-yellow-500/10",
        borderColor: "border-yellow-500/20",
        label: "Login Pending",
      };
    case "Verify pending":
      return {
        icon: ShieldCheckIcon,
        textColor: "text-blue-200",
        iconColor: "text-blue-200",
        bgClass: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
        label: "Verify Pending",
      };
    case "verify_in_progress":
      return {
        icon: ClockIcon,
        textColor: "text-blue-200",
        iconColor: "text-blue-200",
        bgClass: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
        label: "Verifying",
      };
    default:
      return {
        icon: ExclamationCircleIcon,
        textColor: "text-zinc-500",
        iconColor: "text-zinc-500",
        bgClass: "bg-zinc-500/10",
        borderColor: "border-zinc-500/20",
        label: status,
      };
  }
};
const LiAccountList = ({ userId, current_workspace_id }: props) => {
  const queryClient = useQueryClient();
  const { data: accounts, isLoading } = useQuery({
    ...linkedinApi.getUser(userId, current_workspace_id),
  });
  const { data: linkedinAccounts } = useQuery(linkedAccountApi.all);
  const { data: sellerPersonas } = useQuery(sellerPersonaApi.all);
  const { mutateAsync: deleteLinkedinUser } = useDeleteLinkedinUser();
  const { mutateAsync: deleteLinkedinAccount } = useDeleteLinkedinAccount(
    userId,
    current_workspace_id,
  );
  const { mutateAsync: pauseLinkedInCampaign } = usePauseLinkedInCampaign();

  const handleDeleteLiAccount = async ({
    liEmail,
    currentLinkedinAccountId,
  }: {
    liEmail: string;
    currentLinkedinAccountId?: string;
  }) => {
    try {
      setDeleteError(null);
      await deleteLinkedinUser({ liEmail, workspaceId: current_workspace_id });
      if (currentLinkedinAccountId) {
        await deleteLinkedinAccount(currentLinkedinAccountId);
        toast.success("LinkedIn account deleted successfully");
      }

      // After successful deletion, pause LinkedIn campaigns that use this account
      try {
        // Get all LinkedIn campaigns
        const linkedInCampaignsResponse = await queryClient.fetchQuery({
          ...linkedinApi.getCampaigns(userId, current_workspace_id),
        });

        // Find campaigns that use the deleted account's email
        const campaignsToPause =
          linkedInCampaignsResponse?.campaigns?.filter(
            (campaign) =>
              campaign.liEmail === liEmail &&
              campaign.status === LinkedInCampaignStatus.IN_PROGRESS,
          ) || [];

        // Pause each LinkedIn campaign
        for (const campaign of campaignsToPause) {
          try {
            await pauseLinkedInCampaign({
              campaignId: campaign.reachPilotCampaignId,
              body: {
                campaignId: campaign._id,
                liEmail: campaign.liEmail,
              },
            });
          } catch (_) {
            // Log error but don't block the deletion
          }
        }

        if (campaignsToPause.length > 0) {
          toast.success(
            `LinkedIn account deleted. ${campaignsToPause.length} campaign${campaignsToPause.length > 1 ? "s" : ""} paused.`,
          );
        }
      } catch (_) {
        // Log error but don't block the deletion
      }

      // Invalidate and refetch the queries to update the list with correct user/workspace IDs
      await queryClient.invalidateQueries({
        queryKey: linkedinApi.getUser(userId, current_workspace_id).queryKey,
      });
      await queryClient.invalidateQueries({
        queryKey: linkedinApi.getCampaigns(userId, current_workspace_id)
          .queryKey,
      });
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        if (
          error?.response?.data?.message?.includes(
            "associated with one or more campaigns",
          ) ||
          error?.message?.includes("associated with one or more campaigns")
        ) {
          setDeleteError(
            "This LinkedIn account is associated with one or more campaigns. Please remove it from all campaigns before deleting.",
          );
        } else {
          setDeleteError(
            error?.response?.data?.message ||
              error?.response?.data?.errors?.message ||
              error?.message ||
              "Failed to delete LinkedIn account",
          );
        }
      } else {
        setDeleteError("An unexpected error occurred. Please try again.");
      }
    }
  };
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedLinkedinAccount, setSelectedLinkedinAccount] =
    React.useState<LinkedinAccountRow | null>(null);
  const [selectedAssociatedPersonas, setSelectedAssociatedPersonas] =
    React.useState<SellerPersonaRowWithMailboxes[]>([]);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const errorBannerRef = React.useRef<HTMLDivElement>(null);
  const { open: openSenderPersonaLinkedModal } = useSenderPersonaLinkedModal({
    userId,
    workspaceId: current_workspace_id,
    senderPersonaList: sellerPersonas,
  });

  // Scroll to error banner when error occurs
  React.useEffect(() => {
    if (deleteError && errorBannerRef.current) {
      errorBannerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [deleteError]);

  const linkedInsData = React.useMemo(() => {
    if (!accounts?.user?.linkedIns || !linkedinAccounts || !linkedinAccounts) {
      return [];
    }

    return accounts.user.linkedIns
      .filter(({ status }) => status !== "deleted")
      .map((linkedIn) => {
        // Find all seller personas associated with this LinkedIn account
        const associatedPersonas =
          sellerPersonas?.filter((persona) =>
            persona.linkedin_accounts?.some(
              (account) => account.reference_id === linkedIn._id,
            ),
          ) || [];

        const matchingAccount = linkedinAccounts?.find(
          (account) => account?.reference_id === linkedIn._id,
        );

        return {
          ...linkedIn,
          email: linkedIn.liEmail, // Ensure email is always set from liEmail
          associated_personas: associatedPersonas,
          seller_persona_names: associatedPersonas.map((p) => p.name),
          seller_persona_ids: associatedPersonas.map((p) => p.id),
          linkedin_account_id: matchingAccount?.id,
        };
      });
  }, [accounts?.user?.linkedIns, sellerPersonas, linkedinAccounts]);
  // Type for a single row in linkedInsData
  type LinkedInTableRow = {
    // Add all fields from the mapped object in linkedInsData
    id: string;
    email: string;
    linkedin_url: string;
    reference_id: string;
    workspace_id: string;
    status: string;
    profileImageUrl?: string;
    associated_personas: SellerPersonaRowWithMailboxes[];
    seller_persona_names: string[];
    seller_persona_ids: string[];
    linkedin_account_id?: string;
    linkedin_seller_personas?: unknown;
    // ...add any other fields used in the table
  };
  const table = useReactTable({
    columns: [
      {
        accessorKey: "_id",
        size: 20,
        header: () => <div className="w-full text-center">ID</div>,
        cell: (row) => (
          <div className="flex h-full min-h-[56px] items-center">
            {row.getValue().slice(-6)}
          </div>
        ),
      },
      {
        accessorKey: "liEmail",
        size: 20,
        header: () => <div className="w-full text-center">Accounts</div>,
        cell: (row: {
          row: { original: LinkedInTableRow };
          getValue: () => string;
        }) => (
          <div className="flex h-full min-h-[56px] items-center gap-4">
            {row?.row?.original?.profileImageUrl ? (
              <img
                src={row.row.original.profileImageUrl}
                alt="Profile"
                height={40}
                width={40}
                crossOrigin="anonymous"
                className="rounded-2xl"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gray-200">
                <UserIcon className="h-6 w-6 text-gray-500" />
              </div>
            )}
            <span className="max-w-[220px] truncate whitespace-nowrap text-zinc-100">
              {row.getValue()}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        size: 20,
        header: () => <div className="w-full text-center">Status</div>,
        cell: (row) => {
          const value = row.getValue();
          const config = getStatusConfig(value);
          const IconComponent = config.icon;

          const StatusButton = () => (
            <div
              className={`group relative inline-flex max-w-full items-center overflow-hidden rounded-full px-3 py-1 ${config.bgClass} transition-all duration-200`}>
              <div className="flex items-center justify-start gap-1.5">
                {value === "Re-login" ? (
                  <>
                    <span className={`truncate text-sm ${config.textColor}`}>
                      {config.label}
                    </span>
                    <ArrowRightIcon
                      aria-hidden
                      className={`ml-1 h-4 w-4 ${config.textColor} transition-transform group-hover:translate-x-0.5`}
                    />
                  </>
                ) : (
                  <>
                    <IconComponent
                      aria-hidden
                      className={`h-3.5 w-3.5 ${config.iconColor}`}
                    />
                    <span
                      className={`truncate text-xs font-medium ${config.textColor}`}>
                      {config.label}
                    </span>
                  </>
                )}
              </div>
              <div
                className={`absolute inset-0 rounded-full border ${config.borderColor}`}></div>
            </div>
          );

          return (
            <div className="flex h-full min-h-[56px] items-center">
              {config.isLink ? (
                <Link href="/register-linkedin" target="_blank">
                  <StatusButton />
                </Link>
              ) : (
                <StatusButton />
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "personas",
        size: 20,
        header: () => (
          <div className="w-full text-center">Associated Personas</div>
        ),
        cell: (row) => {
          const isActive = row.row.original.status === "active";
          return (
            <div className="flex h-full min-h-[56px] items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                disabled={!isActive}
                className="disabled:opacity-20"
                onClick={async () => {
                  if (!isActive) {
                    return;
                  }
                  openSenderPersonaLinkedModal({
                    currentLinkedInId: row.row.original.linkedin_account_id,
                  });
                }}>
                <SquarePenIcon className="!h-5 !w-5" />
              </Button>
              <div>
                {row.row.original?.seller_persona_names?.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {row.row.original.seller_persona_names.map(
                      (name, index) => (
                        <span
                          key={index}
                          className="inline-block rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-200">
                          {name}
                        </span>
                      ),
                    )}
                  </div>
                ) : (
                  <span className="inline-block rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-500">
                    No personas associated
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: "delete",
        size: 20,
        header: () => <div className="w-full text-center">Actions</div>,
        cell: (row) => (
          <div className="flex h-full min-h-[56px] items-center justify-end">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 disabled:opacity-20"
              onClick={async () => {
                // Map the row to only the fields required for selectedLinkedinAccount
                setDeleteError(null);
                setSelectedLinkedinAccount({
                  id:
                    row.row.original.linkedin_account_id || row.row.original.id,
                  email: row.row.original.email || row.row.original.liEmail, // Always use email, fallback to liEmail
                  linkedin_url: row.row.original.linkedin_url,
                  reference_id: row.row.original.reference_id,
                  workspace_id: row.row.original.workspace_id,
                  linkedin_seller_personas:
                    row.row.original.linkedin_seller_personas || null,
                  usage_reset_date:
                    (row.row.original as { usage_reset_date?: string })
                      .usage_reset_date || new Date().toISOString(),
                  linkedin_account_type: "basic", // use a valid enum value
                  linkedin_connect_used: 0,
                  linkedin_message_used: 0,
                  linkedin_interact_used: 0,
                  linkedin_follow_used: 0,
                  linkedin_leadsearch_used: 0,
                });
                setSelectedAssociatedPersonas(
                  row.row.original.associated_personas || [],
                );
                setDeleteDialogOpen(true);
              }}>
              <Trash2 className="text-red-400" />
            </Button>
          </div>
        ),
      },
    ],
    data: linkedInsData ?? [],
    manualPagination: false,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading) {
    return (
      <div className="mt-80 flex h-full w-full justify-center">
        <Spinner height={20} width={20} />
      </div>
    );
  }
  return (
    <div className="mx-auto mt-2 w-full max-w-6xl rounded-2xl border border-zinc-800 bg-zinc-900/95 p-6 shadow-lg">
      {deleteError && (
        <div
          ref={errorBannerRef}
          className="animate-in slide-in-from-top-2 mb-6 duration-300">
          <div className="relative rounded-xl border border-red-500/20 bg-gradient-to-r from-red-500/10 to-red-600/5 p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              </div>
              <div className="flex-1">
                <h4 className="mb-1 text-sm font-semibold text-red-300">
                  Deletion Failed
                </h4>
                <p className="text-sm leading-relaxed text-red-200/80">
                  {deleteError}
                </p>
              </div>
              <button
                onClick={() => setDeleteError(null)}
                className="flex-shrink-0 rounded-lg p-1 text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                aria-label="Dismiss error">
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="mb-4 flex items-center">
        <UserIcon className="mr-2 h-6 w-6 text-zinc-300" />
        <h3 className="text-lg font-semibold text-zinc-100">
          Connected LinkedIn Accounts
          <span className="ml-1 rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
            {linkedInsData.length}
          </span>
        </h3>
      </div>
      <div className="w-full">
        <Table
          table={table}
          isLoading={isLoading}
          className="w-full !bg-transparent !text-zinc-100"
          tableClass="text-center"
        />
      </div>
      <DeleteLinkedinAccountAlertDialog
        linkedinAccount={selectedLinkedinAccount}
        associatedPersonas={selectedAssociatedPersonas}
        onDelete={async () => {
          await handleDeleteLiAccount({
            liEmail: selectedLinkedinAccount?.email ?? "",
            currentLinkedinAccountId: selectedLinkedinAccount?.id ?? "",
          });
          setDeleteDialogOpen(false);
        }}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        userId={userId}
        workspaceId={current_workspace_id}
      />
    </div>
  );
};

export default LiAccountList;
