"use client";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getPaginationRowModel,
  ColumnDef,
} from "@tanstack/react-table";

export type DataTableColumn<TData, TValue = unknown> = ColumnDef<TData, TValue>;

export interface DataTableProps<TData, TValue = unknown> {
  data: TData[];
  columns: ColumnDef<TData, TValue>[];
  tableClassName?: string;
  headerClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  headerCellClassName?: string;
  paginationClassName?: string;
  containerClassName?: string;
  showPagination?: boolean;
  emptyStateMessage?: string;
  cellClass?: string;
  rowPerPage?: number;
}

export function DataTable<TData, TValue = unknown>({
  data = [],
  columns = [],
  tableClassName = "",
  headerClassName = "bg-gradient-to-b from-[rgba(30,30,35,0.8)] to-[rgba(20,20,25,0.9)]",
  rowClassName = "hover:bg-[#3c3c461a]",
  cellClassName = "max-w-[300px] whitespace-nowrap px-4 py-3 text-sm text-zinc-300",
  headerCellClassName = "px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400",
  paginationClassName = "",
  containerClassName = "overflow-x-auto rounded border border-zinc-800",
  showPagination = true,
  emptyStateMessage = "No data available",
  cellClass,
  rowPerPage = 20,
}: DataTableProps<TData, TValue>) {
  const [rowsPerPage, setRowsPerPage] = useState(rowPerPage);
  const [pageIndex, setPageIndex] = useState(0);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: (updater) => {
      const newState =
        typeof updater === "function"
          ? updater(table.getState().pagination)
          : updater;

      setPageIndex(newState.pageIndex);
      setRowsPerPage(newState.pageSize);
    },
    state: {
      pagination: {
        pageIndex,
        pageSize: showPagination ? rowsPerPage : data.length,
      },
    },
  });

  const totalPages = table.getPageCount();
  const currentPage = pageIndex + 1;
  const rowOptions = [10, 20, 30, 50, 100];

  if (data.length === 0) {
    return (
      <div className={containerClassName}>
        <div className="p-8 text-center text-zinc-400">{emptyStateMessage}</div>
      </div>
    );
  }

  const handlePageChange = (newPageIndex: number) => {
    setPageIndex(newPageIndex);
    table.setPageIndex(newPageIndex);
  };

  return (
    <>
      <div className={containerClassName}>
        <Table
          className={`min-w-full divide-y divide-zinc-800 ${tableClassName}`}>
          <TableHeader className={headerClassName}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={headerCellClassName}
                    style={{
                      width:
                        header.column.getSize() !== 150
                          ? header.column.getSize()
                          : undefined,
                    }}>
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
          <TableBody className="divide-y divide-zinc-800 bg-zinc-900/20">
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className={rowClassName}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={cellClassName}>
                    <div className={cellClass}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </div>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {showPagination && totalPages > 1 && (
        <div className="mb-4 mt-4 flex items-center justify-between gap-2 rounded-b border-t border-zinc-800 bg-zinc-900 px-4 py-2">
          <div className="flex items-center">
            <span className="text-sm text-zinc-400">Rows per page:</span>
            <Select
              onValueChange={(value) => {
                const newPageSize = Number(value);
                setRowsPerPage(newPageSize);
                table.setPageSize(newPageSize);
              }}
              defaultValue={rowsPerPage.toString()}>
              <SelectTrigger className="ml-2 w-24 border border-zinc-700">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="min-w-[160px] border border-white/10 bg-[#1a1a1a]">
                {rowOptions.map((option) => (
                  <SelectItem
                    key={option}
                    value={option.toString()}
                    className="!bg-[#1a1a1a] px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white">
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {totalPages > 1 && (
            <div className={paginationClassName}>
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => {
                        if (table.getCanPreviousPage()) {
                          handlePageChange(pageIndex - 1);
                        }
                      }}
                      className={
                        !table.getCanPreviousPage()
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer bg-zinc-800 text-[#fafafa] hover:!bg-zinc-700 hover:text-[#fafafa]"
                      }
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (number) =>
                      number === 1 ||
                      number === totalPages ||
                      (number >= currentPage - 1 &&
                        number <= currentPage + 1) ? (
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
                        if (table.getCanNextPage()) {
                          handlePageChange(pageIndex + 1);
                        }
                      }}
                      className={
                        !table.getCanNextPage()
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer bg-zinc-800 text-[#fafafa] hover:!bg-zinc-700 hover:text-[#fafafa]"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default DataTable;
