"use client";
import React from "react";
import {
  RowData,
  Table as TableData,
  flexRender,
  Row,
} from "@tanstack/react-table";
import { Spinner } from "../ui/spinner";
import { cn } from "@/client/utils/cn";

type Props<TData extends RowData> = {
  table: TableData<TData>;
  isLoading?: boolean;
  sx?: object;
  className?: string;
  tableClass?: string;
  // Providing a callback for the href adds an `a` tag to each cell
  // Providing a meta.linkable = false doesn't add it to that column
  href?: (row: Row<TData>) => string;
  // Defines how the cell would appear for a row that's expanded
  // A row looks expanded when it has two rows in one
  expandedRowRenderer?: (row: Row<TData>) => React.ReactNode;
};

export const Table = <TData extends RowData>({
  table,
  isLoading,
  href,
  expandedRowRenderer,
  sx,
  className,
  tableClass,
}: Props<TData>) => {
  const linkable = href !== undefined;

  return (
    <div
      className={cn("overflow-x-auto", className)}
      style={{ width: "100%", ...sx }}>
      <table className={`w-full border-collapse overflow-auto ${tableClass}`}>
        {/* Table Head */}
        <thead className="bg-zinc-900">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="text-left">
              {headerGroup.headers.map((header) => {
                return (
                  <th
                    key={header.id}
                    className="truncate px-4 py-3 text-xs font-medium uppercase tracking-wider text-zinc-400"
                    colSpan={header.getSize?.() === 0 ? header.getSize?.() : 1}
                    style={{
                      width: header.getSize?.() === 0 ? "auto" : undefined,
                    }}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        {/* Table Body */}
        <tbody className="relative divide-y divide-zinc-800">
          {isLoading ? (
            <tr>
              <td colSpan={table.getFlatHeaders().length}>
                <div className="flex h-16 items-center justify-center text-sm text-zinc-400">
                  <Spinner
                    color="white"
                    size={10}
                    style={{ width: "2rem", height: "2rem" }}
                  />{" "}
                  Loading...
                </div>
              </td>
            </tr>
          ) : table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <React.Fragment key={row.id}>
                <tr
                  className="text-white transition-all hover:bg-zinc-900"
                  style={{
                    opacity: isLoading ? 0.4 : 1,
                    pointerEvents: isLoading ? "none" : undefined,
                  }}>
                  {row.getVisibleCells().map((cell) => {
                    const content = (
                      <div className="block text-nowrap">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </div>
                    );

                    return (
                      <td
                        key={cell.id}
                        className="px-4 py-3 align-top"
                        colSpan={
                          cell.column.getSize?.() === 0
                            ? cell.column.getSize?.()
                            : 1
                        }
                        style={{
                          width:
                            cell.column.getSize?.() === 0
                              ? undefined
                              : `${cell.column.getSize()}px`,
                        }}>
                        {linkable &&
                        cell.column.columnDef.meta?.linkable !== false ? (
                          <a href={href?.(row)} className="block w-full">
                            {content}
                          </a>
                        ) : (
                          content
                        )}
                      </td>
                    );
                  })}
                </tr>

                {row.getIsExpanded() && (
                  <tr className="bg-zinc-800">
                    <td
                      colSpan={row.getAllCells().length}
                      className="px-2 py-2">
                      {expandedRowRenderer?.(row)}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          ) : (
            <tr>
              <td
                className="py-6 text-center text-sm text-zinc-500"
                colSpan={table.getFlatHeaders().length}>
                No results
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
