import { useDeleteVideoLandingSetting } from "@/client/api/mutations/video-landing-page-settings";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { PencilLine, Plus, Trash2 } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/client/components/ui/button";
import { VideoLandingPageApiResponse } from "@/common/models/api/video-landing-page-settings/types";
import { LandingPageTable } from "../../videoLandingPage/VideoLandingPageTable";
import { videoLandingPageApi } from "@/client/api/query-keys/video-landing-page-settings";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

const PAGE_SIZE = 5;

interface LandingPageUI {
  id: string;
  name: string;
  call_to_action_url: string;
  created_at: string;
}

interface PaginationData {
  currentPage: number;
  pageSize: number;
  totalItems: number;
}

export function VideoLandingSettingsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [isPageChanging, setIsPageChanging] = useState(false);

  const [stablePaginationData, setStablePaginationData] =
    useState<PaginationData>({
      currentPage: 1,
      pageSize: PAGE_SIZE,
      totalItems: 0,
    });

  const pageSize = 5;
  const {
    data: landingPagesData,
    isLoading: isLoadingLandingPages,
    refetch,
  } = useQuery(videoLandingPageApi.all({ page: currentPage, limit: pageSize }));
  const deleteMutation = useDeleteVideoLandingSetting();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<LandingPageUI | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (landingPagesData?.pagination) {
      setStablePaginationData({
        currentPage,
        pageSize: PAGE_SIZE,
        totalItems: landingPagesData.pagination.total || 0,
      });
    }
  }, [landingPagesData, currentPage]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        if (!deleteMutation.isPending) {
          setDeleteModalOpen(false);
          setPageToDelete(null);
        }
      }
    };

    if (deleteModalOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [deleteModalOpen, deleteMutation.isPending]);

  useEffect(() => {
    if (!isLoadingLandingPages) {
      setIsPageChanging(false);
    }
  }, [isLoadingLandingPages, landingPagesData]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const handleDelete = async () => {
    if (pageToDelete) {
      await deleteMutation.mutateAsync(pageToDelete.id);
      setDeleteModalOpen(false);
      setPageToDelete(null);
      const totalItemsAfterDelete = stablePaginationData.totalItems - 1;
      const totalPagesAfterDelete = Math.max(
        1,
        Math.ceil(totalItemsAfterDelete / PAGE_SIZE),
      );
      refetch();

      if (currentPage > totalPagesAfterDelete) {
        handlePageChange(Math.max(1, currentPage - 1));
      }
    }
  };

  const handlePageChange = (page: number) => {
    setStablePaginationData((prev) => ({
      ...prev,
      currentPage: page,
    }));
    setIsPageChanging(true);
    setCurrentPage(page);
  };

  const transformData = (
    data: VideoLandingPageApiResponse["data"],
  ): LandingPageUI[] => {
    return (
      data?.map((item) => ({
        id: item?.id,
        name: item?.name || "",
        call_to_action_url: item?.call_to_action_url || "",
        created_at: item?.created_at || "",
      })) || []
    );
  };

  const columns: ColumnDef<LandingPageUI>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="text-sm font-medium text-white">
          {row.original?.name}
        </div>
      ),
    },
    {
      accessorKey: "call_to_action_url",
      header: "CTA Link",
      cell: ({ row }) => {
        const url = row?.original?.call_to_action_url;
        return (
          <div className="text-sm text-gray-400">
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-blue-400 hover:text-blue-300">
                {url?.substring(0, 30)}
                {url?.length > 30 ? "..." : ""}
              </a>
            ) : (
              <span className="text-gray-500">No CTA URL</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <div className="text-sm text-gray-400">
          {row?.original?.created_at ? formatDate(row.original.created_at) : ""}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Link href={`/settings/video-landing-page/edit/${row.original.id}`}>
            <Button
              variant="ghost"
              className="flex items-center gap-0 text-blue-400 hover:bg-zinc-800 hover:text-blue-300">
              <PencilLine size={16} />
              <span className="ml-1">Edit</span>
            </Button>
          </Link>

          <Button
            variant="ghost"
            onClick={() => {
              setPageToDelete(row.original);
              setDeleteModalOpen(true);
            }}
            className="flex items-center gap-0 text-red-400 hover:bg-zinc-800 hover:text-red-300">
            <Trash2 size={16} />
            <span className="ml-1">Delete</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex min-h-screen bg-[#050507]">
        <div className="flex-1">
          <TitleHeader
            title="Video Landing Pages"
            subtext="Create and manage landing pages for your video outreach campaigns. These pages combine your personalized videos with scheduling tools to capture leads instantly."
          />

          <div className="container mx-auto px-4 py-8">
            <div className="mb-8 flex justify-end">
              <Link href="/settings/video-landing-page/create">
                <button
                  style={{
                    backgroundColor: "#0095ff",
                    color: "white",
                    padding: "10px 20px",
                    borderRadius: "9999px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                    fontWeight: "600",
                    border: "none",
                    cursor: "pointer",
                  }}>
                  <Plus size={16} style={{ marginRight: "8px" }} />
                  Create New Landing Page
                </button>
              </Link>
            </div>
            <div className="overflow-hidden">
              <LandingPageTable
                className="rounded-lg border-2 border-[#2a2a2e] bg-[#111114] shadow-xl"
                columns={columns}
                data={transformData(landingPagesData?.data || [])}
                isLoading={isLoadingLandingPages && !isPageChanging}
                isPageChanging={isPageChanging}
                pagination={
                  stablePaginationData.totalItems > 0
                    ? {
                        currentPage: stablePaginationData.currentPage,
                        pageSize: stablePaginationData.pageSize,
                        totalItems: stablePaginationData.totalItems,
                        onPageChange: handlePageChange,
                      }
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </div>

      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div
            ref={modalRef}
            className="w-full max-w-md rounded-lg bg-[#111114] p-6">
            <h3 className="mb-4 text-xl font-semibold text-white">
              Delete Landing Page
            </h3>
            <p className="mb-6 text-gray-400">
              Are you sure you want to delete this landing page?
            </p>
            <div className="flex justify-end gap-4">
              <Button
                onClick={() => {
                  if (!deleteMutation.isPending) {
                    setDeleteModalOpen(false);
                    setPageToDelete(null);
                  }
                }}
                disabled={deleteMutation.isPending}
                variant="outline">
                Cancel
              </Button>
              <Button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                variant="destructive">
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default VideoLandingSettingsPage;
