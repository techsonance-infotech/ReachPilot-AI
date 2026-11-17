"use client";

import { Table } from "@/client/components/common/Table";
import {
  useReactTable,
  createColumnHelper,
  getCoreRowModel,
  ColumnDef,
} from "@tanstack/react-table";
import { Text } from "@/client/components/ui/text";
import React, { useState, useEffect } from "react";
import { EntityTypes } from "@/types";
import Pagination from "./Pagination";
import { CsvRow } from "@/common/models/api/lists";

export type EntityListProps = {
  data: CsvRow[];
  entityType: string;
  count: number;
  isLoading: boolean;
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
  setPagination?: React.Dispatch<
    React.SetStateAction<{
      pageIndex: number;
      pageSize: number;
    }>
  >;
};

const EntityList = ({
  data,
  entityType,
  setPagination,
  pagination,
  isLoading,
  count,
}: EntityListProps) => {
  const [filteredData, setFilteredData] = useState(data);

  useEffect(() => {
    setFilteredData(data);
  }, [data]);
  const formatColumnName = (id: string) => {
    return id.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const campaignColumnHelper = createColumnHelper<CsvRow>();
  let columns: ColumnDef<CsvRow, string | boolean>[] = [];
  if (entityType == EntityTypes.Campaigns) {
    columns = [
      campaignColumnHelper.accessor("name", {
        header: formatColumnName("name"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("status", {
        header: formatColumnName("status"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("is_active", {
        header: formatColumnName("is_active"),
        cell: (row) => <Text>{row.getValue() === true ? "Yes" : "No"}</Text>,
      }),
      campaignColumnHelper.accessor("description", {
        header: formatColumnName("description"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
    ];
  } else if (entityType == EntityTypes.CampaignMembers) {
    columns = [
      campaignColumnHelper.accessor("name", {
        header: formatColumnName("name"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("campaign_name", {
        header: formatColumnName("campaign_name"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("linkedin_url", {
        header: formatColumnName("linkedin_url"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("status", {
        header: formatColumnName("status"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("title", {
        header: formatColumnName("title"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("email", {
        header: formatColumnName("email"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("type", {
        header: formatColumnName("type"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
    ];
  } else if (entityType == EntityTypes.SFActivityLogs) {
    columns = [
      campaignColumnHelper.accessor("sync_type", {
        header: formatColumnName("sync_type"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("sync_entity", {
        header: formatColumnName("sync_entity"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("status", {
        header: formatColumnName("status"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
    ];
  } else if (entityType == EntityTypes.HSLists) {
    columns = [
      campaignColumnHelper.accessor("list_id", {
        header: formatColumnName("list_id"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("name", {
        header: formatColumnName("name"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
    ];
  } else if (entityType == EntityTypes.HSContacts) {
    columns = [
      campaignColumnHelper.accessor("firstname", {
        header: formatColumnName("firstname"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("lastname", {
        header: formatColumnName("lastname"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("list_name", {
        header: formatColumnName("list_name"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("linkedin_url", {
        header: formatColumnName("linkedin_url"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("email", {
        header: formatColumnName("email"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("phone", {
        header: formatColumnName("phone"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("company", {
        header: formatColumnName("company"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("jobtitle", {
        header: formatColumnName("jobtitle"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("zip", {
        header: formatColumnName("zip"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
    ];
  } else if (entityType == EntityTypes.HSActivityLogs) {
    columns = [
      campaignColumnHelper.accessor("sync_type", {
        header: formatColumnName("sync_type"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("sync_entity", {
        header: formatColumnName("sync_entity"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
      campaignColumnHelper.accessor("status", {
        header: formatColumnName("status"),
        cell: (row) => <Text>{row.getValue()}</Text>,
      }),
    ];
  }

  const table = useReactTable({
    columns,
    data: filteredData,
    manualPagination: true,
    rowCount: count,
    state: {
      pagination,
    },
    getCoreRowModel: getCoreRowModel(),
    defaultColumn: {
      minSize: 0,
      size: 0,
    },
  });

  return (
    <div className="flex min-h-[80vh] w-full flex-col justify-between">
      <Table table={table} isLoading={isLoading} />

      <div className="mb-4 mt-8 w-full px-[30%]">
        <Pagination
          currentPage={pagination.pageIndex + 1}
          totalPages={table.getPageCount()}
          onPageChange={(pageNumber) => {
            setPagination!((prev) => {
              return {
                ...prev,
                pageIndex: pageNumber - 1,
              };
            });
          }}
          pageSize={pagination.pageSize}
          totalRecords={count}
        />
      </div>
    </div>
  );
};

export default EntityList;
