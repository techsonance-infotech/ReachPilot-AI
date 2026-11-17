"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  getSortedRowModel,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { PromptModal } from "./PromptModal";
import { useQuery } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useRouter } from "next/navigation";
import { isVideoCampaign } from "@/client/utils/campaign";
import { isLinkedInCampaignType } from "@instasdr/db";

interface PromptAnalytics {
  promptId: string;
  promptName: string;
  TotalMessageSent: string;
  totalreplied: string;
  positiveReplies: string;
  negativeReplies: string;
  neutralReplies: string;
  prospectsCount: string;
}

interface PromptAnalyticsData {
  summary: {
    totalMessagesSent: number;
    totalReplies: number;
    totalPositiveReplies: number;
    totalNegativeReplies: number;
    overallReplyRate: string;
  };
  promptAnalytics: PromptAnalytics[];
}

interface PromptPerformanceProps {
  data?: PromptAnalyticsData;
  isLoading: boolean;
  error: Error | null;
  campaignId: string;
}

// Column definitions for the table
const createColumns = (
  onPromptClick: (promptId: string) => void,
  onMetricClick: (
    promptId: string,
    metricType: string,
    campaignId: string,
  ) => void,
  campaignId: string,
): ColumnDef<PromptAnalytics>[] => [
  {
    accessorKey: "promptName",
    header: ({ column }) => {
      return (
        <button
          className="flex items-center space-x-2 hover:text-zinc-200"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Prompt Name</span>
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowUpDown className="h-4 w-4" />
          )}
        </button>
      );
    },
    cell: ({ row }) => (
      <div
        className="-m-2 flex cursor-pointer items-center rounded-lg p-2 transition-colors hover:bg-zinc-700/30"
        onClick={() => onPromptClick(row.original.promptId)}>
        <div className="mr-3 h-2 w-2 rounded-full bg-blue-400"></div>
        <span className="font-medium text-zinc-100 hover:text-white">
          {row.getValue("promptName")}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "TotalMessageSent",
    header: ({ column }) => {
      return (
        <button
          className="flex items-center space-x-2 hover:text-zinc-200"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Messages Sent</span>
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowUpDown className="h-4 w-4" />
          )}
        </button>
      );
    },
    cell: ({ row }) => (
      <button
        onClick={() => onMetricClick(row.original.promptId, "sent", campaignId)}
        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-300 transition-colors hover:bg-blue-500/20">
        {row.getValue("TotalMessageSent")}
      </button>
    ),
    sortingFn: (rowA, rowB) => {
      const a = parseInt(rowA.getValue("TotalMessageSent") || "0");
      const b = parseInt(rowB.getValue("TotalMessageSent") || "0");
      return a - b;
    },
  },
  {
    accessorKey: "totalreplied",
    header: ({ column }) => {
      return (
        <button
          className="flex items-center space-x-2 hover:text-zinc-200"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Total Replies</span>
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowUpDown className="h-4 w-4" />
          )}
        </button>
      );
    },
    cell: ({ row }) => (
      <button
        onClick={() =>
          onMetricClick(row.original.promptId, "replied", campaignId)
        }
        className="inline-flex cursor-pointer items-center justify-center rounded-full bg-purple-500/10 px-3 py-1 text-sm font-medium text-purple-300 transition-colors hover:bg-purple-500/20">
        {row.getValue("totalreplied")}
      </button>
    ),
    sortingFn: (rowA, rowB) => {
      const a = parseInt(rowA.getValue("totalreplied") || "0");
      const b = parseInt(rowB.getValue("totalreplied") || "0");
      return a - b;
    },
  },
  {
    accessorKey: "positiveReplies",
    header: ({ column }) => {
      return (
        <button
          className="flex items-center space-x-2 hover:text-zinc-200"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Positive</span>
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowUpDown className="h-4 w-4" />
          )}
        </button>
      );
    },
    cell: ({ row }) => (
      <button
        onClick={() =>
          onMetricClick(row.original.promptId, "positive", campaignId)
        }
        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-green-500/30 bg-green-500/20 px-3 py-1 text-sm font-medium text-green-400 transition-colors hover:bg-green-500/30">
        {row.getValue("positiveReplies")}
      </button>
    ),
    sortingFn: (rowA, rowB) => {
      const a = parseInt(rowA.getValue("positiveReplies") || "0");
      const b = parseInt(rowB.getValue("positiveReplies") || "0");
      return a - b;
    },
  },
  {
    accessorKey: "negativeReplies",
    header: ({ column }) => {
      return (
        <button
          className="flex items-center space-x-2 hover:text-zinc-200"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Negative</span>
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowUpDown className="h-4 w-4" />
          )}
        </button>
      );
    },
    cell: ({ row }) => (
      <button
        onClick={() =>
          onMetricClick(row.original.promptId, "negative", campaignId)
        }
        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-red-500/30 bg-red-500/20 px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/30">
        {row.getValue("negativeReplies")}
      </button>
    ),
    sortingFn: (rowA, rowB) => {
      const a = parseInt(rowA.getValue("negativeReplies") || "0");
      const b = parseInt(rowB.getValue("negativeReplies") || "0");
      return a - b;
    },
  },
  {
    accessorKey: "neutralReplies",
    header: ({ column }) => {
      return (
        <button
          className="flex items-center space-x-2 hover:text-zinc-200"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Neutral</span>
          {column.getIsSorted() === "asc" ? (
            <ArrowUp className="h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowUpDown className="h-4 w-4" />
          )}
        </button>
      );
    },
    cell: ({ row }) => (
      <button
        onClick={() =>
          onMetricClick(row.original.promptId, "neutral", campaignId)
        }
        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/20 px-3 py-1 text-sm font-medium text-amber-400 transition-colors hover:bg-amber-500/30">
        {row.getValue("neutralReplies")}
      </button>
    ),
    sortingFn: (rowA, rowB) => {
      const a = parseInt(rowA.getValue("neutralReplies") || "0");
      const b = parseInt(rowB.getValue("neutralReplies") || "0");
      return a - b;
    },
  },
  {
    id: "replyRate",
    header: "Reply Rate",
    cell: ({ row }) => {
      const totalSent = parseInt(row.getValue("TotalMessageSent") || "0");
      const totalReplied = parseInt(row.getValue("totalreplied") || "0");
      const replyRate =
        totalSent > 0 ? ((totalReplied / totalSent) * 100).toFixed(1) : "0";

      return (
        <div className="flex items-center justify-center">
          <span className="text-lg font-bold text-white">{replyRate}%</span>
        </div>
      );
    },
    enableSorting: false,
  },
];

const StatCard = ({
  title,
  value,
  color,
  onClick,
}: {
  title: string;
  value: number | string;
  color?: "green" | "red" | "amber";
  onClick?: () => void;
}) => {
  const colorClasses = {
    green: "text-green-400",
    red: "text-red-400",
    amber: "text-amber-400",
  };
  return (
    <div
      className={`rounded-lg border border-zinc-800 p-4 ${onClick ? "cursor-pointer transition-colors hover:bg-zinc-700/30" : ""}`}
      onClick={onClick}>
      <p className="mb-1 text-sm text-zinc-400">{title}</p>
      <p
        className={`text-3xl font-bold ${color ? colorClasses[color] : "text-white"}`}>
        {value}
      </p>
    </div>
  );
};

export const PromptPerformance = ({
  data,
  isLoading,
  error,
  campaignId,
}: PromptPerformanceProps) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const router = useRouter();

  // Initialize table with empty data to avoid conditional hook calls
  const stats = data?.summary;
  const prompts = data?.promptAnalytics || [];

  // Fetch selected prompt data using useQuery
  const {
    data: promptData,
    isLoading: isLoadingPrompt,
    error: _promptError,
  } = useQuery({
    ...campaignApi.emailPrompt(campaignId, selectedPromptId!),
    enabled: !!selectedPromptId && !!campaignId,
  });

  // Fetch campaign data to determine if it's a LinkedIn campaign
  const { data: campaignData } = useQuery({
    ...campaignApi.single(campaignId),
    enabled: !!campaignId,
  });

  // Determine if this is a video campaign
  const isVideoCampaignFlag = campaignData
    ? isVideoCampaign(campaignData)
    : false;

  const handlePromptClick = (promptId: string) => {
    setSelectedPromptId(promptId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPromptId(null);
  };

  const handleMetricClick = (
    promptId: string,
    metricType: string,
    campaignId: string,
  ) => {
    // eslint-disable-next-line no-console
    console.log("promptId :>> ", promptId);
    // Map metric types to sentiment filters
    const sentimentMap: Record<string, string[]> = {
      sent: ["All"], // Show all emails for this prompt, regardless of current sentiment
      replied: ["Replied"],
      positive: ["Positive"],
      negative: ["Negative"],
      neutral: ["Neutral"],
    };

    const sentiments = sentimentMap[metricType] || [];

    // Build URL parameters
    const params = new URLSearchParams({
      type: "campaign",
      id: campaignId,
      ...(sentiments.length > 0 && { sentiments: sentiments.join(",") }),
    });

    // Only add prompt_id if it's not "all" (which means show all prompts)
    if (promptId && promptId !== "all") {
      params.set("prompt_id", promptId);
    }

    // Add campaign_type parameter based on the campaign data
    if (campaignData) {
      const campaignType = isLinkedInCampaignType(campaignData.type)
        ? "LinkedIn"
        : "Email";
      // Use + for spaces in campaign_type parameter (like unibox expects)
      const encodedCampaignType = campaignType.replace(/ /g, "+");
      params.set("campaign_type", encodedCampaignType);
    }

    // Navigate to Unibox with filters
    router.push(`/unibox?${params.toString()}`);
  };

  const columns = createColumns(
    handlePromptClick,
    handleMetricClick,
    campaignId,
  );

  // Calculate total neutral replies from prompts data
  const totalNeutralReplies = prompts.reduce((total, prompt) => {
    return total + parseInt(prompt.neutralReplies || "0");
  }, 0);

  const table = useReactTable({
    data: prompts,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  });

  if (isLoading) {
    return (
      <div className="py-8 text-center text-zinc-400">
        Loading A/B Test data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 text-center text-red-500">
        Failed to load prompt analytics.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-8 text-center text-zinc-400">No data available.</div>
    );
  }

  return (
    <div className="mt-8 p-6">
      {/* Prompt Modal */}
      <PromptModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        promptData={promptData || null}
        isLoading={isLoadingPrompt}
        isVideoCampaign={isVideoCampaignFlag}
      />

      {/* Top Level Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard
          title="Total Sent"
          value={stats?.totalMessagesSent || 0}
          onClick={() => handleMetricClick("all", "sent", campaignId)}
        />
        <StatCard
          title="Total Replies"
          value={stats?.totalReplies || 0}
          onClick={() => handleMetricClick("all", "replied", campaignId)}
        />
        <StatCard
          title="Positive"
          value={stats?.totalPositiveReplies || 0}
          color="green"
          onClick={() => handleMetricClick("all", "positive", campaignId)}
        />
        <StatCard
          title="Negative"
          value={stats?.totalNegativeReplies || 0}
          color="red"
          onClick={() => handleMetricClick("all", "negative", campaignId)}
        />
        <StatCard
          title="Neutral"
          value={totalNeutralReplies}
          color="amber"
          onClick={() => handleMetricClick("all", "neutral", campaignId)}
        />
      </div>

      {/* Prompt Performance Breakdown Table */}
      <div>
        <h3 className="mb-6 text-2xl font-bold text-white">
          Prompt Performance Breakdown
        </h3>
        <div className="overflow-hidden rounded-lg border border-zinc-800">
          <Table>
            <TableHeader className="bg-zinc-800/50">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-b border-zinc-800">
                  {headerGroup.headers.map((header, index) => (
                    <TableHead
                      key={header.id}
                      className={`px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider text-zinc-300 ${
                        index < headerGroup.headers.length - 1
                          ? "border-r border-zinc-800"
                          : ""
                      }`}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="divide-y divide-zinc-800">
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, index) => (
                  <TableRow
                    key={row.id}
                    className={`transition-colors hover:bg-zinc-700/30 ${
                      index % 2 === 0 ? "bg-zinc-800/20" : "bg-zinc-800/10"
                    }`}>
                    {row.getVisibleCells().map((cell, cellIndex) => (
                      <TableCell
                        key={cell.id}
                        className={`px-6 py-4 text-center ${
                          cellIndex < row.getVisibleCells().length - 1
                            ? "border-r border-zinc-800"
                            : ""
                        }`}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-zinc-400">
                    No data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary Cards Row */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-zinc-700 bg-gradient-to-r from-green-500/10 to-green-600/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">Best Performing</p>
                <p className="text-lg font-semibold text-green-400">
                  {(() => {
                    if (prompts.length === 0) {
                      return "N/A";
                    }

                    // Check if all prompts have the same message count
                    const messageCounts = prompts.map((p) =>
                      parseInt(p.TotalMessageSent || "0"),
                    );
                    const allSameCount = messageCounts.every(
                      (count) => count === messageCounts[0],
                    );

                    if (allSameCount && messageCounts[0] === 1) {
                      return "---";
                    }

                    // Find best performing prompt based on positive reply rate
                    const bestPrompt = prompts.reduce((best, current) => {
                      const currentRate =
                        parseInt(current.positiveReplies || "0") /
                        parseInt(current.TotalMessageSent || "1");
                      const bestRate =
                        parseInt(best.positiveReplies || "0") /
                        parseInt(best.TotalMessageSent || "1");
                      return currentRate > bestRate ? current : best;
                    });

                    return bestPrompt.promptName;
                  })()}
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/20">
                <span className="text-sm text-green-400">🏆</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-700 bg-gradient-to-r from-blue-500/10 to-blue-600/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">Highest Volume</p>
                <p className="text-lg font-semibold text-blue-400">
                  {(() => {
                    if (prompts.length === 0) {
                      return "N/A";
                    }

                    // Check if all prompts have the same message count
                    const messageCounts = prompts.map((p) =>
                      parseInt(p.TotalMessageSent || "0"),
                    );
                    const allSameCount = messageCounts.every(
                      (count) => count === messageCounts[0],
                    );

                    if (allSameCount && messageCounts[0] === 1) {
                      return "---";
                    }

                    // Find highest volume prompt
                    const maxPrompt = prompts.reduce((max, current) => {
                      const currentCount = parseInt(
                        current.TotalMessageSent || "0",
                      );
                      const maxCount = parseInt(max.TotalMessageSent || "0");
                      return currentCount > maxCount ? current : max;
                    });

                    return maxPrompt.promptName;
                  })()}
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20">
                <span className="text-sm text-blue-400">📊</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-700 bg-gradient-to-r from-purple-500/10 to-purple-600/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">Total Prompts</p>
                <p className="text-lg font-semibold text-purple-400">
                  {prompts.length}
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/20">
                <span className="text-sm text-purple-400">📝</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
