"use client";

import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { Table } from "../common/Table";
import { useQuery } from "@tanstack/react-query";
import { visitorContactApi } from "@/client/api/query-keys/importedContacts";
import Pagination from "@/client/components/salesforce/Pagination";
import { useDebouncedCallback } from "use-debounce";
// import { Spinner } from "../ui/spinner"; // Currently unused
import type { Database } from "@reachpilot-ai/db";

type VisitorContactRow = Database["public"]["Tables"]["visitor_contacts"]["Row"];

const visitorContactsColumnHelper = createColumnHelper<VisitorContactRow>();

// Default columns for visitor contacts
const DEFAULT_COLUMNS = [
  {
    key: "email",
    displayName: "Email",
    size: 3,
  },
  {
    key: "first_name",
    displayName: "First Name",
    size: 2,
  },
  {
    key: "last_name", 
    displayName: "Last Name",
    size: 2,
  },
  {
    key: "full_name",
    displayName: "Full Name", 
    size: 2,
  },
  {
    key: "linkedin_url",
    displayName: "LinkedIn URL",
    size: 3,
  },
  {
    key: "created_at",
    displayName: "Created At",
    size: 2,
  },
];

type VisitorCsvViewProps = {
  searchQuery: string;
};

export default function VisitorCsvView({ searchQuery }: VisitorCsvViewProps) {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  });

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  const debouncedSearchHandler = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, 500);

  React.useEffect(() => {
    debouncedSearchHandler(searchQuery);
  }, [searchQuery, debouncedSearchHandler]);

  // Fetch the visitor contacts data
  const { data: visitorContacts, isLoading } = useQuery(
    visitorContactApi.all(id, {
      page: pagination.pageIndex,
      pageSize: pagination.pageSize,
      search: debouncedSearch,
    }),
  );

  const filteredContacts = useMemo(() => {
    if (
      !visitorContacts?.visitorContacts ||
      visitorContacts?.visitorContacts.length === 0
    ) {
      return [];
    }
    return visitorContacts.visitorContacts;
  }, [visitorContacts]);

  // Create table columns based on default columns
  const tableColumns = useMemo(() => {
    return DEFAULT_COLUMNS.map((column) => {
      return visitorContactsColumnHelper.accessor(
        column.key as keyof VisitorContactRow,
        {
          size: column.size,
          header: () => (
            <h2 className="text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
              {column.displayName}
            </h2>
          ),
          cell: (row) => {
            const value = row.getValue();
            let displayValue = "";
            
            if (value !== null && value !== undefined) {
              if (column.key === "created_at") {
                // Format the date
                displayValue = new Date(value as string).toLocaleDateString();
              } else {
                displayValue = String(value);
              }
            }

            return (
              <p className="block w-full text-sm text-white">
                {displayValue}
              </p>
            );
          },
        },
      );
    });
  }, []);

  const table = useReactTable({
    columns: tableColumns,
    data: filteredContacts || [],
    manualPagination: true,
    rowCount: visitorContacts?.count,
    state: {
      pagination,
    },
    getCoreRowModel: getCoreRowModel(),
  });

  const totalRows = visitorContacts?.count || 0;

  return (
    <div className="flex min-h-[80vh] w-full flex-col">
      <div className="w-full border-b p-5">
        {totalRows === 0 && !isLoading && (
          <div className="my-5 flex items-center justify-center rounded-lg border border-gray-200 p-5">
            <p className="text-gray-500">No visitor contacts found. Visitors will appear here once they submit forms on your tracked websites.</p>
          </div>
        )}
        <Table
          table={table}
          isLoading={isLoading}
          className="rounded-lg border"
          tableClass="min-w-[1000px]"
        />
      </div>
      <div className="w-full">
        <Pagination
          currentPage={pagination.pageIndex + 1}
          totalPages={table.getPageCount()}
          onPageChange={(pageNumber) => {
            setPagination((prev) => {
              return {
                ...prev,
                pageIndex: pageNumber - 1,
              };
            });
          }}
          pageSize={pagination.pageSize}
          totalRecords={totalRows}
        />
      </div>
    </div>
  );
}
