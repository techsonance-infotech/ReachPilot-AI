import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Filter,
  Loader2,
  X,
} from "lucide-react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { Invoice } from "@/client/api/query-keys/invoice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@radix-ui/react-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import Loader from "../Loader";

const filterOptions = [
  {
    key: "dateRange",
    label: "Date Range",
    options: [
      { label: "All Time", value: "all_time" },
      { label: "Last 30 Days", value: "last_30_days" },
      { label: "Last 6 Months", value: "last_6_months" },
      { label: "Last 12 Months", value: "last_12_months" },
    ],
  },
];

interface InvoiceTableProps {
  invoices: Invoice[];
  isLoading: boolean;
  filters: InvoiceFilterState;
  onFilterChange: (key: keyof InvoiceFilterState, value: string) => void;

  isFetching?: boolean;
  handlePrevPage?: () => void;
  handleNextPage?: () => void;
  canGoToPrevPage?: boolean;
  canGoToNextPage?: boolean;
}

type InvoiceFilterState = {
  dateRange: string;
};

export default function InvoiceTable({
  invoices,
  isLoading,
  filters,
  onFilterChange,
  isFetching,
  handlePrevPage,
  handleNextPage,
  canGoToPrevPage,
  canGoToNextPage,
}: InvoiceTableProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const [loadingPdfId, setLoadingPdfId] = useState<string | null>(null);
  const handleDownloadPDF = (pdfUrl: string | null, invoiceId: string) => {
    if (pdfUrl) {
      setLoadingPdfId(invoiceId);

      setTimeout(() => {
        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = `invoice-${invoiceId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => {
          setLoadingPdfId(null);
        }, 500);
      }, 1000);
    }
  };

  const columns: ColumnDef<Invoice, unknown>[] = [
    {
      accessorKey: "number",
      header: "Invoice",
      cell: ({ row }) => (
        <div className="flex items-center">
          <div className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-teal-500/10 text-teal-500">
            <FileText className="h-4 w-4" />
          </div>
          <span className="ml-3 font-medium">{row.getValue("number")}</span>
        </div>
      ),
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => formatDate(row.getValue("date")),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => formatCurrency(row.getValue("amount")),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = (row.getValue("status") as string).toLowerCase();
        return (
          <span
            className={`inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-medium uppercase tracking-wider ${
              status === "paid"
                ? "bg-[#10b9811a] text-[#10b981e6]"
                : "bg-red-500/10 text-red-500"
            }`}>
            {status === "paid"
              ? "Paid"
              : status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        );
      },
    },
    {
      id: "action",
      header: "Action",
      cell: ({ row }) => {
        const invoice = row.original;
        const isLoading = loadingPdfId === invoice.id;

        return (
          <div className="flex items-center justify-end space-x-2 text-right">
            <button
              className="inline-flex min-w-[60px] items-center justify-center rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
              onClick={() => handleDownloadPDF(invoice.pdf, invoice.id)}
              disabled={!invoice.pdf || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  <span>Loading</span>
                </>
              ) : (
                <>
                  <Download className="mr-1 h-4 w-4" />
                  <span>PDF</span>
                </>
              )}
            </button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: invoices,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true,
  });

  return (
    <>
      <div className="mb-6 flex flex-col items-start justify-between md:flex-row md:items-center">
        <div className="mb-4 md:mb-0">
          <div className="relative flex items-center">
            <Select
              onValueChange={(value: string) => {
                const [filterKey, filterValue] = value.split("|");
                onFilterChange(
                  filterKey as keyof InvoiceFilterState,
                  filterValue,
                );
              }}>
              <SelectTrigger
                className={`flex items-center rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm transition hover:bg-zinc-800`}>
                <Filter className="mr-2 h-4 w-4" />
                Filters
                <ChevronDown className="ml-2 h-4 w-4" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="z-10 mt-1 rounded-lg border border-zinc-700/50 bg-zinc-800 p-4 text-white shadow-lg">
                {filterOptions.map((category) => (
                  <div key={category.key}>
                    <div className="min-w-[230px]">
                      <div className="mb-4">
                        <h4 className="mb-2 text-xs uppercase tracking-wider text-zinc-400">
                          {category.label}
                        </h4>
                        <div className="space-y-2">
                          {category.options.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={`${category.key}|${option.value}`}
                              className={`flex items-center rounded-md border ${
                                filters[
                                  category.key as keyof InvoiceFilterState
                                ] === option.value
                                  ? "border-teal-500/50 bg-teal-500/10 hover:bg-teal-500/10"
                                  : "border-zinc-800 bg-zinc-800"
                              } px-3 py-2 text-sm transition hover:bg-zinc-900 focus-visible:outline-none`}>
                              <div className="flex w-full items-center justify-between">
                                {option.label}
                                {filters[
                                  category.key as keyof InvoiceFilterState
                                ] === option.value && (
                                  <Check className="h-4 w-4" />
                                )}
                              </div>
                            </SelectItem>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </SelectContent>
            </Select>

            {Object.entries(filters)?.map(([key, value]) =>
              value && value !== "all_time" ? (
                <div
                  key={key}
                  className="ml-2 flex items-center rounded-full bg-teal-500/10 px-3 py-1 text-xs text-teal-400">
                  {filterOptions
                    .find((category) => category.key === key)
                    ?.options.find((option) => option.value === value)?.label ||
                    value}
                  <button
                    className="ml-2"
                    onClick={() =>
                      onFilterChange(
                        key as keyof InvoiceFilterState,
                        "all_time",
                      )
                    }>
                    <X size={12} />
                  </button>
                </div>
              ) : null,
            )}
          </div>
        </div>
      </div>

      <div className="mb-8 overflow-hidden rounded-lg border border-zinc-700/50 bg-zinc-900/50">
        <Table>
          <TableHeader className="bg-gradient-to-b from-[rgba(30,30,35,0.8)] to-[rgba(20,20,25,0.9)]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="!border-b-0 hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={`${
                      header.id === "action" ? "w-24" : ""
                    } h-auto px-4 py-[17px] text-xs font-semibold uppercase tracking-wider text-zinc-200`}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="!border-b-0 hover:bg-transparent">
                <TableCell colSpan={columns.length} className="text-center">
                  <Loader position="relative" />
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="!border-b-0 transition-colors hover:bg-zinc-800/30">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="px-4 py-[17px]">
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
                  className="py-6 text-center text-zinc-500">
                  No invoices found matching your criteria
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && invoices && invoices?.length > 0 && (
        <div className="mb-6 mt-4 flex items-center justify-between">
          <div className="text-sm text-zinc-500"></div>

          <div className="flex items-center">
            <button
              className="mx-1 flex h-8 w-8 items-center justify-center rounded border border-zinc-700 bg-zinc-800/60 text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 disabled:hover:bg-zinc-800/60"
              onClick={handlePrevPage}
              disabled={!canGoToPrevPage || isFetching}>
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              className="mx-1 flex h-8 w-8 items-center justify-center rounded border border-zinc-700 bg-zinc-800/60 text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 disabled:hover:bg-zinc-800/60"
              onClick={handleNextPage}
              disabled={!canGoToNextPage || isFetching}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
