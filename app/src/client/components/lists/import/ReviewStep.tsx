"use client";
import React, { useEffect } from "react";
import { AlertCircle, CircleCheck, Loader2, ArrowRight } from "lucide-react";
import { Button } from "../../ui/button";
import DataTable from "../../common/DataTable";
import { StepProps } from "./EntityImportContainer";
import { createColumnHelper, ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";

interface SummaryItemProps {
  label: string;
  value: string | number;
}

interface PreviewRowData extends Record<string, unknown> {
  [key: string]: string;
}

const SummaryItem: React.FC<SummaryItemProps> = ({ label, value }) => (
  <div>
    <span className="block text-sm text-zinc-400">{label}:</span>
    <span className="text-white">{value}</span>
  </div>
);

const ReviewStep: React.FC<StepProps> = ({
  file,
  formik,
  data,
  headers,
  error,
  isImporting,
  isSuccess,
  redirectUrl,
  defaultColumns,
  handleImport,
  setStep,
  renderError,
}) => {
  const router = useRouter();
  const mappedHeaders = headers.filter((h) => h.fieldName !== "skip");
  const importType = headers.some((h) => h.fieldName === "domain")
    ? "Domains"
    : headers.some((h) => h.fieldName === "linkedin_url")
      ? "LinkedIn Leads"
      : "Contacts";

  useEffect(() => {
    let redirectTimer: NodeJS.Timeout;

    if (isSuccess && redirectUrl) {
      redirectTimer = setTimeout(() => {
        router.push(redirectUrl);
      }, 2000);
    }

    return () => {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, [isSuccess, redirectUrl, router]);

  const tableData: PreviewRowData[] = data.map((row) => {
    const processedRow: PreviewRowData = {};

    mappedHeaders.forEach((header) => {
      if (row[header.headerName] !== undefined) {
        processedRow[header.headerName] = String(row[header.headerName]);
      } else {
        processedRow[header.headerName] = "";
      }
    });

    return processedRow;
  });

  const columnHelper = createColumnHelper<PreviewRowData>();

  const columns: ColumnDef<PreviewRowData, string>[] = mappedHeaders.map(
    (header) => {
      const headerName = header.headerName;
      const columnTitle =
        defaultColumns.find((c) => c.value === header.fieldName)?.label ||
        header.fieldName;

      return columnHelper.accessor((row) => row[headerName] as string, {
        id: headerName,
        header: columnTitle,
        cell: (info) => info.getValue(),
      });
    },
  );

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
          <CircleCheck className="h-10 w-10 text-emerald-500" />
        </div>
        <h3 className="mb-2 text-xl font-semibold text-white">
          Import Successful!
        </h3>
        <p className="mb-8 text-center text-zinc-300">
          Your {importType} have been successfully imported to "
          {formik.values.name}".
        </p>
        <div className="flex items-center justify-center gap-2 text-center text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          <p>Redirecting to your list shortly...</p>
          {redirectUrl && (
            <Button
              onClick={() => router.push(redirectUrl)}
              variant="link"
              className="flex items-center text-emerald-500 hover:text-emerald-400">
              Go now <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  const isDisable =
    !formik.values.name.trim() || !!formik.values.error || !!formik.errors.name;

  return (
    <div>
      <h3 className="mb-6 text-xl font-semibold">Review & Import</h3>

      {error &&
        (renderError ? (
          renderError(error)
        ) : (
          <div className="mb-4 flex items-center rounded-md border border-red-800 bg-red-900/20 p-3 text-sm text-red-300">
            <AlertCircle className="mr-2 h-4 w-4 flex-shrink-0" />
            {error.message}
          </div>
        ))}

      <div className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
        <h4 className="mb-4 flex items-center text-lg font-medium">
          <CircleCheck className="mr-2 h-5 w-5 text-emerald-500" />
          Import Summary
        </h4>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SummaryItem label="File" value={file?.name || "N/A"} />
          <SummaryItem label="List Name" value={formik.values.name} />
          <SummaryItem label="Records" value={data.length} />
          <SummaryItem
            label="Fields Mapped"
            value={`${mappedHeaders.length} of ${headers.length}`}
          />
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
        <h4 className="mb-4 text-lg font-medium">Data Preview</h4>
        <DataTable
          data={tableData.slice(0, 2)}
          columns={columns}
          containerClassName="overflow-x-auto rounded border border-zinc-800 max-h-[500px]"
          cellClassName="!white-space-normal max-w-[300px] min-w-[200px]"
          headerCellClassName="max-w-[300px] min-w-[200px] "
          emptyStateMessage="No data available for preview"
          cellClass="line-clamp-2"
          showPagination={false}
        />
        {tableData.length > 2 && (
          <p className="mt-3 text-xs text-zinc-400">
            Showing 2 rows of {tableData.length} total records
          </p>
        )}
      </div>

      <div className="mb-8 flex items-center rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
        <AlertCircle className="mr-3 h-5 w-5 flex-shrink-0 text-amber-500" />
        <p className="text-sm text-zinc-300">
          Please review your data carefully before importing. Once imported, the
          data will be processed and ready for use.
        </p>
      </div>

      <div className="mt-6 flex justify-between">
        <Button
          type="button"
          onClick={() => setStep(2)}
          className="rounded-md border-0 bg-zinc-800 px-6 py-2 text-sm font-medium transition-colors hover:bg-zinc-700"
          disabled={isImporting}>
          Back
        </Button>
        <Button
          type="button"
          onClick={handleImport}
          disabled={
            isImporting ||
            (!!error &&
              error.type !== "invalid_domains" &&
              error.type !== "duplicate_domains") ||
            isDisable
          }
          className="flex items-center rounded-md bg-emerald-600 px-6 py-2">
          {isImporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Importing...
            </>
          ) : (
            "Complete Import"
          )}
        </Button>
      </div>
    </div>
  );
};

export default ReviewStep;
