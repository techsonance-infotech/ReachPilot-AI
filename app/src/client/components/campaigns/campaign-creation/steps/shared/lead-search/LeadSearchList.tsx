import { genericStatus, Person } from "@reachpilot-ai/db";
import { DataTable } from "@/client/components/common/DataTable";
import { createColumnHelper, ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import React, { useState } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/client/components/ui/pagination";

type ColumnValue =
  | string
  | (typeof genericStatus.Values)[keyof typeof genericStatus.Values]
  | "N/A";

const columnHelper = createColumnHelper<Person>();

const columns: ColumnDef<Person, ColumnValue>[] = [
  columnHelper.accessor("name", {
    id: "name",
    header: "Name",
    cell: ({ row }) => {
      const name = row.original.name ?? "N/A";
      const photoUrl = row.original.photo_url;
      const linkedinUrl = row.original.linkedin_url;

      return (
        <div className="flex min-w-0 items-center gap-2">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={name}
              className="h-6 w-6 flex-shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="h-6 w-6 flex-shrink-0 rounded-full bg-zinc-600" />
          )}
          {linkedinUrl ? (
            <Link
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-words text-xs text-blue-400 hover:text-blue-300 hover:underline">
              {name}
            </Link>
          ) : (
            <span className="break-words text-xs">{name}</span>
          )}
        </div>
      );
    },
  }),
  columnHelper.accessor((row) => row.title ?? "N/A", {
    id: "title",
    header: "Job Title",
    cell: ({ getValue }) => {
      const title = getValue();
      return (
        <span className="block break-words text-xs" title={title as string}>
          {title}
        </span>
      );
    },
  }),
  columnHelper.accessor((row) => row.organization?.name ?? "N/A", {
    id: "company_name",
    header: "Company",
    cell: ({ getValue }) => {
      const company = getValue();
      return (
        <span className="block break-words text-xs" title={company as string}>
          {company}
        </span>
      );
    },
  }),
  columnHelper.accessor((row) => row.organization?.website_url ?? "N/A", {
    id: "company_website",
    header: "Website",
    cell: ({ row }) => {
      const url = row.original.organization?.website_url;
      if (!url) {
        return "N/A";
      }

      const displayUrl = url.replace(/^https?:\/\//, "");
      const href = url.startsWith("http") ? url : `https://${url}`;

      return (
        <Link href={href} target="_blank" rel="noopener noreferrer">
          <span
            className="block break-words text-xs text-blue-400 hover:underline"
            title={displayUrl}>
            {displayUrl}
          </span>
        </Link>
      );
    },
  }),
  columnHelper.accessor((row) => row.country ?? "N/A", {
    id: "country",
    header: "Country",
    cell: ({ getValue }) => {
      const country = getValue();
      return (
        <span className="block break-words text-xs" title={country as string}>
          {country}
        </span>
      );
    },
  }),
  columnHelper.accessor((row) => row.state ?? "N/A", {
    id: "state",
    header: "State",
    cell: ({ getValue }) => {
      const state = getValue();
      return (
        <span className="block break-words text-xs" title={state as string}>
          {state}
        </span>
      );
    },
  }),
  columnHelper.accessor((row) => row.city ?? "N/A", {
    id: "city",
    header: "City",
    cell: ({ getValue }) => {
      const city = getValue();
      return (
        <span className="block break-words text-xs" title={city as string}>
          {city}
        </span>
      );
    },
  }),
];

interface LeadSearchListProps {
  leadList: Person[];
}

export function LeadSearchList({ leadList }: LeadSearchListProps) {
  // Pagination state
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [pageIndex, setPageIndex] = useState(0);
  const totalPages = Math.ceil(leadList.length / rowsPerPage);
  const currentPage = pageIndex + 1;
  const rowOptions = [10, 20, 30, 50, 100];

  // Paginated data
  const paginatedLeads = leadList.slice(
    pageIndex * rowsPerPage,
    (pageIndex + 1) * rowsPerPage,
  );

  const handlePageChange = (newPageIndex: number) => {
    setPageIndex(newPageIndex);
  };

  return (
    <div className="flex h-[calc(100vh-230px+8px)] flex-col">
      <div className="flex-1 overflow-hidden">
        <div className="h-full w-full overflow-y-auto">
          <DataTable
            data={paginatedLeads}
            columns={columns}
            showPagination={false}
            rowPerPage={rowsPerPage}
            containerClassName="rounded-lg border border-zinc-800 w-full"
            tableClassName="w-full table-auto"
            headerClassName="bg-zinc-900 sticky top-0 z-10"
            rowClassName="hover:bg-zinc-900/50"
            cellClassName="px-3 py-3 text-sm text-zinc-300 break-words border-0"
            headerCellClassName="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400 whitespace-nowrap border-0"
          />
        </div>
      </div>
      {/* Pagination bar always visible */}
      {totalPages > 1 && (
        <div className="mb-4 mt-4 flex items-center justify-between gap-2 rounded-b border-t border-zinc-800 bg-zinc-900 px-4 py-2">
          <div className="flex items-center">
            <span className="text-sm text-zinc-400">Rows per page:</span>
            <select
              className="ml-2 w-24 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-zinc-300"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPageIndex(0);
              }}>
              {rowOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => {
                      if (pageIndex > 0) {
                        handlePageChange(pageIndex - 1);
                      }
                    }}
                    className={
                      pageIndex === 0
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer bg-zinc-800 text-[#fafafa] hover:!bg-zinc-700 hover:text-[#fafafa]"
                    }
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (number) =>
                    number === 1 ||
                    number === totalPages ||
                    (number >= currentPage - 1 && number <= currentPage + 1) ? (
                      <PaginationItem key={number}>
                        <PaginationLink
                          onClick={() => handlePageChange(number - 1)}
                          isActive={currentPage === number}
                          className="cursor-pointer">
                          {number}
                        </PaginationLink>
                      </PaginationItem>
                    ) : number === currentPage - 2 ||
                      number === currentPage + 2 ? (
                      <PaginationItem key={number}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : null,
                )}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => {
                      if (pageIndex < totalPages - 1) {
                        handlePageChange(pageIndex + 1);
                      }
                    }}
                    className={
                      pageIndex === totalPages - 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer bg-zinc-800 text-[#fafafa] hover:!bg-zinc-700 hover:text-[#fafafa]"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      )}
    </div>
  );
}
