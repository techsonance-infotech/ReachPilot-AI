"use client";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import toast from "react-hot-toast";
import { listViewType, ListViewType } from "@reachpilot-ai/db";
import { useDeleteList, useUpdateList } from "@/client/api/mutations/list";
import { useRenameEntityModal } from "@/client/components/modals/rename/useRenameEntityModal";
import { RenameEntityFormSchema } from "@/client/components/modals/rename/RenameEntityModal";
import { FormikHelpers } from "formik";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";
import { useState, useEffect } from "react";
import { useUser } from "@/client/hooks/useUser";
import {
  Send,
  Reply,
  MailOpen,
  MousePointerClick,
  CalendarClock,
  ThumbsUp,
  ThumbsDown,
  Circle,
  XCircle,
  Video,
  Eye,
  UserPlus,
  UserCheck,
  AlertCircle,
  Inbox,
  ChevronDown,
  DownloadIcon,
  Search,
  CircleDashed,
  Loader,
  CircleX,
  UserMinus,
  MessageCircleQuestion,
} from "lucide-react";

import { Select } from "../ui/select";
import {
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@radix-ui/react-select";
import NoPermissionModal from "../modals/NoPermissionModal";

import { useCreditCheckModal } from "../modals/credit-check/hooks/useCreditCheckModal";
import { useQuery } from "@tanstack/react-query";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { CampaignType } from "@reachpilot-ai/db/src/types/knex";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";

type Params = { id: string };

type EmailSentimentSelectOption = {
  value: string;
  label: string;
  dotColor: string;
};

export const linkedInSentimentSelectOptions = [
  { value: "All", label: "All", dotColor: "#A0AEC0", icon: Circle },
  { value: "Sent", label: "Sent", dotColor: "#5B8BD0", icon: Send },
  {
    value: "Waiting",
    label: "Waiting",
    dotColor: "#F6AD55",
    icon: CalendarClock,
  },
  { value: "Replied", label: "Replied", dotColor: "#60a5fa", icon: Reply },
  { value: "Positive", label: "Positive", dotColor: "#60a5fa", icon: ThumbsUp },
  { value: "Neutral", label: "Neutral", dotColor: "#8B8290", icon: Circle },
  {
    value: "Negative",
    label: "Negative",
    dotColor: "#F687B3",
    icon: ThumbsDown,
  },
  { value: "follow", label: "Follow", dotColor: "#A0AEC0", icon: Circle },
  {
    value: "interact",
    label: "Like and Comment",
    dotColor: "#A0AEC0",
    icon: ThumbsUp,
  },
  { value: "endorse", label: "Endorse", dotColor: "#A0AEC0", icon: Circle },
  {
    value: "Connect-withdrawal",
    label: "Connect-withdrawal",
    dotColor: "#F56565",
    icon: UserMinus,
  },
  {
    value: "Connect-sent",
    label: "Connect-sent",
    dotColor: "#7F5AD5",
    icon: UserPlus,
  },
  {
    value: "1st-follow-up",
    label: "1st Follow-up",
    dotColor: "#3b82f6",
    icon: Inbox,
  },
  {
    value: "2nd-follow-up",
    label: "2nd Follow-up",
    dotColor: "#A78BFA",
    icon: Inbox,
  },
  {
    value: "3rd-follow-up",
    label: "3rd Follow-up",
    dotColor: "#F56565",
    icon: Inbox,
  },
  {
    value: "4th-follow-up",
    label: "4th Follow-up",
    dotColor: "#60a5fa",
    icon: Inbox,
  },
  {
    value: "Open-profile",
    label: "Open-profile",
    dotColor: "#5B8BD0",
    icon: Eye,
  },
  {
    value: "InMail-sent",
    label: "InMail-sent",
    dotColor: "#5B8BD0",
    icon: MailOpen,
  },
  {
    value: "Connected",
    label: "Connected",
    dotColor: "#60a5fa",
    icon: UserCheck,
  },
  {
    value: "Connect-w/o Message",
    label: "Connect-w/o Message",
    dotColor: "#93c5fd",
    icon: UserPlus,
  },
  {
    value: "Skipped",
    label: "Skipped",
    dotColor: "#F56565",
    icon: UserMinus,
  },
  {
    value: "Not-replied",
    label: "Not-replied",
    dotColor: "#F56565",
    icon: Circle,
  },
];

export const emailSentimentSelectOptionsWithAll = [
  { value: "All", label: "All", dotColor: "#A0AEC0", icon: Circle },
  { value: "Sent", label: "Sent", dotColor: "#5B8BD0", icon: Send },
  { value: "Replied", label: "Replied", dotColor: "#60a5fa", icon: Reply },
  { value: "Opened", label: "Opened", dotColor: "#7F5AD5", icon: MailOpen },
  {
    value: "Clicked",
    label: "Clicked",
    dotColor: "#3b82f6",
    icon: MousePointerClick,
  },
  {
    value: "Out of office",
    label: "Out of office",
    dotColor: "#9F7AEA", // chakraTheme.colors.purple[400]
    icon: CalendarClock,
  },
  {
    value: "Unsubscribed",
    label: "Unsubscribed",
    dotColor: "#F56565",
    icon: XCircle,
  },
  {
    value: "Scheduled",
    label: "Scheduled",
    dotColor: "#A78BFA",
    icon: CalendarClock,
  },
  {
    value: "Enriched",
    label: "Enriched",
    dotColor: "#A78BFA",
    icon: CalendarClock,
  },
  { value: "Positive", label: "Positive", dotColor: "#60a5fa", icon: ThumbsUp },
  {
    value: "Question",
    label: "Question",
    dotColor: "#7F5AD5",
    icon: MessageCircleQuestion,
  },
  { value: "Neutral", label: "Neutral", dotColor: "#8B8290", icon: Circle },
  {
    value: "Negative",
    label: "Negative",
    dotColor: "#F687B3",
    icon: ThumbsDown,
  },
  {
    value: "Bounced",
    label: "Bounced",
    dotColor: "#F6AD55",
    icon: AlertCircle,
  }, // chakraTheme.colors.orange[400]
  {
    value: "Video clicked",
    label: "Video clicked",
    dotColor: "#ECC94B", // chakraTheme.colors.yellow[400]
    icon: MousePointerClick,
  },
  {
    value: "Video watched",
    label: "Video watched",
    dotColor: "#0BC5EA", // chakraTheme.colors.cyan[400]
    icon: Video,
  },
  {
    value: "1st-follow-up",
    label: "1st Follow-up",
    dotColor: "#3b82f6",
    icon: Inbox,
  },
  {
    value: "2nd-follow-up",
    label: "2nd Follow-up",
    dotColor: "#A78BFA",
    icon: Inbox,
  },
  {
    value: "3rd-follow-up",
    label: "3rd Follow-up",
    dotColor: "#F56565",
    icon: Inbox,
  },
  {
    value: "4th-follow-up",
    label: "4th Follow-up",
    dotColor: "#60a5fa",
    icon: Inbox,
  },
  {
    value: "NotStarted",
    label: "Not Started",
    dotColor: "#F56565",
    icon: CircleDashed,
  },
  {
    value: "InProgress",
    label: "In Progress",
    dotColor: "#F6AD55",
    icon: Loader,
  },
  {
    value: "Completed",
    label: "Completed",
    dotColor: "#60a5fa",
    icon: UserCheck,
  },
  {
    value: "Skipped",
    label: "Skipped",
    dotColor: "#F56565",
    icon: CircleX,
  },
];

interface ApiError {
  message?: string;
  errors?: Array<unknown>;
  validationErrors?: null | unknown;
}

export default function ContactListControls({
  searchQuery,
  setSearchQuery,
}: {
  searchQuery: string;
  setSearchQuery: (data: string) => void;
}) {
  const user = useUser();

  const params = useParams<Params>();
  const id = params?.id ?? "";
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedListName = searchParams?.get("name");
  const listType = searchParams?.get("type") as ListViewType;
  const campaignType = searchParams?.get("campaignType") as CampaignType | null;
  const isLinkedInCampaign =
    campaignType && isLinkedInCampaignType(campaignType);
  const { data: exportcsvFeatureData, refetch: refetchExportcsvFeatureData } =
    useQuery(featureCheckApi.check(["exportCSV"]));

  const { open: openModal } = useCreditCheckModal({
    ...exportcsvFeatureData,
  });

  const sentimentSelectOptions = isLinkedInCampaign
    ? linkedInSentimentSelectOptions
    : emailSentimentSelectOptionsWithAll;

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EmailSentimentSelectOption>(
    sentimentSelectOptions.find((opt) => opt.value === "All")!,
  );
  const filteredOptions = sentimentSelectOptions.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase()),
  );

  const [noPermission, setNoPermission] = useState(false);

  const { open: openConfirmationModal } = useConfirmationModal({
    confirmButtonText: "Delete",
    variant: "danger",
    description: (
      <>
        Are you sure? You want to delete the list "
        <strong>{selectedListName}</strong>"?
        <br />
        All data in this list will be lost and all campaigns associated to this
        list will be paused.
      </>
    ),
    onConfirm: onDeleteList,
    title: "Delete list",
    confirmationCloseMode: "onEndConfirm",
  });

  const { mutateAsync: updateList } = useUpdateList();
  const { mutateAsync: deleteList } = useDeleteList();
  const { open: openRenameModal, close: closeRenameModal } =
    useRenameEntityModal({
      modalHeader: "Rename list",
      nameInputProps: {
        placeholder: "My list",
        label: "List name",
      },
      confirmButtonText: "Rename",
      initialValues: {
        name: selectedListName!,
      },
      isInitialValid: false,
      onSubmit: onSubmitRenameList,
    });

  const router = useRouter();

  useEffect(() => {
    const urlValue = searchParams?.get("statements") || "All";
    const found =
      sentimentSelectOptions.find((opt) => opt.value === urlValue) ||
      sentimentSelectOptions.find((opt) => opt.value === "All")!;
    setSelected(found);
  }, [searchParams, sentimentSelectOptions]);

  const onClickExportAsCsv = async () => {
    if (!user.canEdit) {
      setNoPermission(true);
      return;
    }

    const { data: exportcsvFeatureData } = await refetchExportcsvFeatureData();

    if (!exportcsvFeatureData?.allowed) {
      openModal(exportcsvFeatureData);
      return;
    }

    switch (listType) {
      case listViewType.Values.CONTACT:
      case listViewType.Values.LINKEDIN:
        window.open(`/api/lists/${id}/contacts/download`);
        break;
      case listViewType.Values.DOMAIN:
        window.open(`/api/lists/${id}/domains/download`);
        break;
      case listViewType.Values.CAMPAIGN:
        const filter = selected.value || "All";
        window.open(
          `/api/campaigns/${id}/download?filter=${encodeURIComponent(filter)}`,
        );
        break;
      case listViewType.Values.SALESFORCE:
        window.open(
          `/api/salesforce/campaigns/${id}/campaign_members/download`,
        );
        break;
      case listViewType.Values.HUBSPOT:
        window.open(
          `/api/hubspot/contact-lists/${id}/contacts/download`,
        );
        break;
      default:
        break;
    }
  };

  async function onSubmitRenameList(
    values: RenameEntityFormSchema,
    formik: FormikHelpers<RenameEntityFormSchema>,
  ) {
    try {
      await updateList({
        id: id,
        name: values.name,
      });

      const newSearchParams = new URLSearchParams(searchParams?.toString());
      newSearchParams.set("name", values.name);
      router.push(`${pathname}?${newSearchParams.toString()}`);

      closeRenameModal();
      toast.success("List name changed");
    } catch (_error) {
      const error = _error as ApiError;
      if (
        error?.message?.includes(
          "duplicate key value violates unique constraint",
        )
      ) {
        formik.setFieldError("name", "A list with this name already exists");
      } else {
        formik.setFieldError("name", "Error updating list");
      }
    }
  }

  async function onDeleteList(listId: string) {
    try {
      await deleteList(listId);
      router.push("/lists");
      toast.success("List deleted");
    } catch (_error) {
      throw "There's been an error deleting the list. Please try again";
    }
  }

  function updateUrl(statement: string) {
    const updatedSearchParams = new URLSearchParams(searchParams?.toString());
    updatedSearchParams.set("statements", statement);

    window.history.pushState(null, "", "?" + updatedSearchParams.toString());
  }

  return (
    <div className="flex h-full w-full items-center justify-between border-b p-4">
      <h2 className="text-xl font-semibold text-white">
        {selectedListName
          ? selectedListName?.length > 30
            ? `${selectedListName?.slice(0, 30)}...`
            : selectedListName
          : "Loading workspace"}{" "}
      </h2>
      <div className="flex gap-3">
        <div className="flex h-10 w-56 items-center gap-2 rounded-md border bg-zinc-900 py-1 pl-2 pr-1 ring-0 transition focus-within:ring-2 focus-within:ring-zinc-700">
          <Search className="h-5 w-5 text-zinc-600" />
          <input
            type="tel"
            placeholder="Search contacts..."
            className="h-full w-full bg-zinc-900 text-sm outline-none placeholder:text-zinc-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {(listType === listViewType.Values.CONTACT ||
          listType === listViewType.Values.DOMAIN ||
          listType === listViewType.Values.LINKEDIN) && (
          <button
            className="rounded-md border bg-zinc-900 px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-700 hover:text-white"
            onClick={() =>
              user.canEdit ? openRenameModal() : setNoPermission(true)
            }>
            Rename
          </button>
        )}
        {listType === listViewType.Values.CAMPAIGN && (
          <div className="flex h-full">
            <Select
              value={selected.value}
              onValueChange={(val) => {
                const opt = sentimentSelectOptions.find((o) => o.value === val);

                if (!opt) {
                  return;
                }
                setSelected(opt);
                updateUrl(opt?.value || "");
              }}>
              <SelectTrigger className="flex h-10 w-56 items-center justify-between gap-2 rounded-md bg-zinc-800 px-3 text-sm text-white hover:bg-zinc-700">
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: selected?.dotColor }}
                  />
                  <h2 className="pl-2 text-sm font-medium">{selected.label}</h2>
                  <SelectValue placeholder="Select sentiment" />
                </div>

                <ChevronDown className="h-4 w-4 text-zinc-400" />
              </SelectTrigger>

              <SelectContent className="z-50 w-56 rounded-md bg-zinc-900 p-2 shadow-lg ring-1 ring-zinc-700">
                {/* Search Box */}
                <div className="mb-2 flex h-8 w-full items-center gap-2 rounded bg-zinc-800 px-2 text-xs text-white ring-0 focus-within:ring-2 focus-within:ring-zinc-600">
                  <Search className="h-4 w-4 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 bg-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>

                {/* Options */}
                <div className="max-h-[600px] overflow-y-auto">
                  {filteredOptions.map((option) => {
                    const isSelected = selected?.value === option.value;
                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        className={`"flex flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm text-white hover:bg-zinc-700 ${
                          isSelected && "bg-zinc-700"
                        }`}>
                        <option.icon
                          className={"mr-1 h-4 w-4"}
                          style={{ color: option.dotColor }}
                        />
                        {option.label}
                      </SelectItem>
                    );
                  })}
                </div>
              </SelectContent>
            </Select>
          </div>
        )}
        <button
          className="flex gap-2 text-nowrap rounded-md border bg-zinc-900 px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-700 hover:text-white"
          onClick={onClickExportAsCsv}
          disabled={!user.canEdit}>
          <DownloadIcon className="h-5 w-5 text-zinc-600" />
          <p className="text-sm text-zinc-400">Export as CSV</p>
        </button>

        {(listType === listViewType.Values.CONTACT ||
          listType === listViewType.Values.DOMAIN ||
          listType === listViewType.Values.LINKEDIN) && (
          <button
            className="rounded-md border bg-zinc-900 px-3 py-2 text-sm text-red-400 hover:border-red-400 hover:bg-zinc-700 hover:text-white"
            disabled={!user.canEdit}
            onClick={() =>
              user.canEdit
                ? openConfirmationModal({
                    data: id,
                  })
                : setNoPermission(true)
            }>
            Delete
          </button>
        )}
      </div>
      {noPermission && (
        <NoPermissionModal close={() => setNoPermission(false)} />
      )}
    </div>
  );
}
