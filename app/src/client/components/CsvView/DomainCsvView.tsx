"use client";

import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { useEffect, useMemo, useState } from "react";
import { domainsListApi } from "@/client/api/query-keys/domainList";
import { useQuery } from "@tanstack/react-query";
import { ImportedDomainRow } from "@reachpilot-ai/db";
import { useParams } from "next/navigation";
import Pagination from "../salesforce/Pagination";
import { Table } from "@/client/components/common/Table";
import { useDebouncedCallback } from "use-debounce";

const domainColumnHelper = createColumnHelper<ImportedDomainRow>();
let totalRows = 0;
type Params = { id: string };

export default function DomainCsvView({
  searchQuery,
}: {
  searchQuery: string;
}) {
  const params = useParams<Params>();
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

  useEffect(() => {
    debouncedSearchHandler(searchQuery);
  }, [searchQuery, debouncedSearchHandler]);

  const { data: domains, isLoading } = useQuery(
    domainsListApi.all(id, {
      page: pagination.pageIndex,
      pageSize: pagination.pageSize,
      search: debouncedSearch,
    }),
  );

  const domainData = useMemo(() => {
    if (!domains?.importedDomains || domains?.importedDomains.length === 0) {
      return [];
    }
    if (!debouncedSearch) {
      return domains?.importedDomains;
    }
    const domainsList = domains?.importedDomains;
    const filteredDomain = domainsList.filter((domain) => {
      if (!domain) {
        return false;
      }

      const trimmedQuery = debouncedSearch.trim().toLowerCase();
      if (trimmedQuery === "") {
        return true;
      }

      return Object.entries(domain).some(([_, value]) => {
        if (value === null || value === undefined) {
          return false;
        }
        return String(value).toLowerCase().startsWith(trimmedQuery);
      });
    });
    return filteredDomain;
  }, [domains, debouncedSearch]);

  if (domains) {
    totalRows = domains.count;
  }

  const table = useReactTable({
    columns: [
      domainColumnHelper.accessor("name", {
        size: 20,
        header: () => <span>Domain</span>,
        cell: (row) => <span>{row.getValue()}</span>,
      }),
      domainColumnHelper.accessor("company_name", {
        size: 20,
        header: () => <span>Company Name</span>,
        cell: (row) => <span>{row.getValue() ?? "-"}</span>,
      }),
      domainColumnHelper.accessor("company_linkedin_url", {
        size: 20,
        header: () => <span>Company LinkedIn URL</span>,
        cell: (row) => <span>{row.getValue() ?? "-"}</span>,
      }),
    ],
    data: domainData || [],
    manualPagination: true,
    rowCount: totalRows,
    state: {
      pagination,
    },
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="flex min-h-[80vh] w-full flex-col justify-between">
      <div className="w-full border-b p-5">
        <Table
          table={table}
          isLoading={isLoading}
          className="rounded-lg border"
        />
      </div>

      <div className="mb-4 mt-8 w-full">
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
