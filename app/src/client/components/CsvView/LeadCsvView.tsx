"use client";

import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { createSupabaseClient } from "@/client/services/supabase";
import toast from "react-hot-toast";
import { Table } from "../common/Table";
import { useQuery } from "@tanstack/react-query";
import { listApi } from "@/client/api/query-keys/list";
import { importedContactApi } from "@/client/api/query-keys/importedContacts";
import { ImportedContactRow } from "@reachpilot-ai/db";
import Pagination from "@/client/components/salesforce/Pagination";
import { useDebouncedCallback } from "use-debounce";
import { Spinner } from "../ui/spinner";

// Remove unused Json type
// type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

const contactsColumnHelper = createColumnHelper<ImportedContactRow>();

// Custom type for mapped columns object
type MappedColumnsType = Record<
  string,
  { type: string; mapped: boolean; headerName?: string }
>;

// Predefined set of columns for lead contacts if no mapped columns are available
const DEFAULT_COLUMNS = [
  {
    key: "first_name",
    displayName: "First Name",
    size: 1,
  },
  {
    key: "last_name",
    displayName: "Last Name",
    size: 1,
  },
  {
    key: "email",
    displayName: "Email",
    size: 2,
  },
  {
    key: "linkedin_url",
    displayName: "LinkedIn URL",
    size: 3,
  },
  {
    key: "phone_number",
    displayName: "Phone",
    size: 2,
  },
  {
    key: "company_name",
    displayName: "Company",
    size: 2,
  },
  {
    key: "job_title",
    displayName: "Job Title",
    size: 2,
  },
  {
    key: "country",
    displayName: "Country",
    size: 1,
  },
];

type LeadCsvViewProps = {
  searchQuery: string;
};

export default function LeadCsvView({ searchQuery }: LeadCsvViewProps) {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  });

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [directListData, setDirectListData] = useState<Record<
    string,
    unknown
  > | null>(null);

  const debouncedSearchHandler = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, 500);

  useEffect(() => {
    debouncedSearchHandler(searchQuery);
  }, [searchQuery, debouncedSearchHandler]);

  // Fetch the list data to get mapped columns
  const { data: contactList } = useQuery(listApi.single(id));

  // Directly fetch the list data as a fallback
  useEffect(() => {
    if (!contactList && id) {
      const fetchListDirectly = async () => {
        try {
          const supabase = createSupabaseClient();
          // Use more specific query and make sure we're querying the correct workspace
          const { data, error } = await supabase
            .from("lists")
            .select("*")
            .eq("id", id)
            .limit(1)
            .maybeSingle();

          if (error) {
            // Error handled silently
          } else if (data) {
            setDirectListData(data);
          }
        } catch (_err) {
          // Error handled silently
        }
      };

      fetchListDirectly();
    }
  }, [contactList, id]);

  // Fetch the actual contacts data
  const { data: contacts, isLoading } = useQuery(
    importedContactApi.all(id, {
      page: pagination.pageIndex,
      pageSize: pagination.pageSize,
      search: debouncedSearch,
    }),
  );

  const [loading, setLoading] = useState(false);

  const supabase = createSupabaseClient();

  useEffect(() => {
    if (contactList && contactList.import_status === "PENDING") {
      setLoading(true);
    } else {
      setLoading(false);
    }

    const subscription = supabase.channel("schema-db-changes").on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "contact_lists",
      },
      (payload) => {
        if (payload.new.import_status) {
          setLoading(true);
        } else {
          toast("Importing was successfull");
          setLoading(false);
        }
      },
    );

    subscription.subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [contactList, supabase]);

  const filteredContacts = useMemo(() => {
    if (
      !contacts?.importedContacts ||
      contacts?.importedContacts.length === 0
    ) {
      return [];
    }
    if (!debouncedSearch) {
      return contacts?.importedContacts;
    }
    const contactsList = contacts?.importedContacts;
    const filteredContacts = contactsList.filter((contact) => {
      if (!contact) {
        return false;
      }

      const trimmedQuery = debouncedSearch.trim().toLowerCase();
      if (trimmedQuery === "") {
        return true;
      }

      return Object.entries(contact).some(([_, value]) => {
        if (value === null || value === undefined) {
          return false;
        }
        return String(value).toLowerCase().startsWith(trimmedQuery);
      });
    });
    return filteredContacts;
  }, [contacts, debouncedSearch]);

  // Create table columns based on mapped_columns from either API or direct fetch
  const tableColumns = useMemo(() => {
    // Use mapped_columns from either contactList or directListData
    const mappedColumns =
      contactList?.mapped_columns || directListData?.mapped_columns;

    // If no mapped_columns from either source, use default columns
    if (!mappedColumns) {
      return DEFAULT_COLUMNS.map((column) => {
        return contactsColumnHelper.accessor(
          column.key as keyof ImportedContactRow,
          {
            size: column.size,
            header: () => (
              <h2 className="text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                {column.displayName}
              </h2>
            ),
            cell: (row) => {
              // Explicitly cast the value to string to avoid ReactNode type issues
              const value = row.getValue();
              const displayValue =
                value !== null && value !== undefined ? String(value) : "";

              return (
                <p className="block w-full text-sm text-white">
                  {displayValue}
                </p>
              );
            },
          },
        );
      });
    }

    // Create array of columns from the mapped_columns object
    const allColumns = [];

    // First, add all default columns that are mapped=true
    for (const [key, config] of Object.entries(
      mappedColumns as MappedColumnsType,
    )) {
      if (config.type === "default" && config.mapped === true) {
        allColumns.push({
          key,
          displayName: config.headerName || key,
          type: "default",
        });
      }
    }

    // Next, add all custom columns that are mapped=true
    for (const [key, config] of Object.entries(
      mappedColumns as MappedColumnsType,
    )) {
      if (config.type === "custom" && config.mapped === true) {
        allColumns.push({
          key,
          displayName: config.headerName || key,
          type: "custom",
        });
      }
    }

    // Finally, add any remaining default columns that are mapped=false
    for (const [key, config] of Object.entries(
      mappedColumns as MappedColumnsType,
    )) {
      if (config.type === "default" && config.mapped === false) {
        allColumns.push({
          key,
          displayName: config.headerName || key,
          type: "default",
        });
      }
    }

    // Generate actual table columns from our column definitions
    return allColumns.map((column) => {
      if (column.type === "default") {
        // For default columns, directly access the property
        return contactsColumnHelper.accessor(
          column.key as keyof ImportedContactRow,
          {
            size: 2,
            header: () => (
              <h2 className="text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                {column.displayName}
              </h2>
            ),
            cell: (row) => {
              // Explicitly cast the value to string to avoid ReactNode type issues
              const value = row.getValue();
              const displayValue =
                value !== null && value !== undefined ? String(value) : "";

              return (
                <p className="block w-full text-sm text-white">
                  {displayValue}
                </p>
              );
            },
          },
        );
      } else {
        // For custom columns, access via custom_data
        return contactsColumnHelper.accessor(
          (row) => {
            if (row.custom_data && typeof row.custom_data === "object") {
              // Return the value from custom_data
              return (row.custom_data as Record<string, unknown>)[column.key];
            }
            return null;
          },
          {
            id: column.key,
            size: 2,
            header: () => (
              <h2 className="text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                {column.displayName}
              </h2>
            ),
            cell: (info) => {
              // Explicitly cast the value to string to avoid ReactNode type issues
              const value = info.getValue();
              const displayValue =
                value !== null && value !== undefined ? String(value) : "";

              return (
                <p className="block w-full text-sm text-white">
                  {displayValue}
                </p>
              );
            },
          },
        );
      }
    });
  }, [contactList, directListData]);

  const table = useReactTable({
    columns: tableColumns,
    data: filteredContacts || [],
    manualPagination: true,
    rowCount: contacts?.count,
    state: {
      pagination,
    },
    getCoreRowModel: getCoreRowModel(),
  });

  const totalRows = contacts?.count || 0;

  return (
    <div className="flex min-h-[80vh] w-full flex-col">
      <div className="w-full border-b p-5">
        {loading && (
          <div className="my-5 flex items-center gap-5 rounded-lg border border-gray-200 p-5">
            <Spinner size="lg" /> <h1>Importing data, please wait...</h1>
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
