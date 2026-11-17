"use client";
import React, { MouseEvent, useMemo } from "react";
import { AlertCircle, Tag } from "lucide-react";
import { StepProps } from "./EntityImportContainer";
import { Button } from "../../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Alert, AlertDescription, AlertTitle } from "../../ui/alert";
import { createColumnHelper, type ColumnDef } from "@tanstack/react-table";
import { ContactListDialog } from "./ContactListDialog";
import { isValidLinkedInProfileUrl } from "@/common/utils/string";

interface TableRowData extends Record<string, unknown> {
  headerName: string;
  sampleValue: string;
  mapToValue: string;
  index: number;
}

const ColumnMappingStep: React.FC<StepProps> = ({
  headers,
  data,
  error,
  defaultColumns,
  allowCustomFields,
  handleMappingChange,
  setStep,
  renderError,
  setData,
  type: importType,
}) => {
  const tableData: TableRowData[] = headers.map((header, index) => {
    return {
      headerName: header.headerName,
      sampleValue:
        data.length > 0 && data[0][header.headerName] !== undefined
          ? String(data[0][header.headerName])
          : "",
      mapToValue: header.fieldName,
      index,
    };
  });

  // Sort tableData to prioritize default columns first
  const sortedTableData = [...tableData].sort((a, b) => {
    const aIsDefaultField = defaultColumns.some(
      (col) => col.value === a.mapToValue,
    );
    const bIsDefaultField = defaultColumns.some(
      (col) => col.value === b.mapToValue,
    );

    // If both are default fields or both are not default fields, maintain original order
    if (aIsDefaultField === bIsDefaultField) {
      return 0;
    }

    // Put default fields first
    return aIsDefaultField ? -1 : 1;
  });

  const columnHelper = createColumnHelper<TableRowData>();

  const linkedinHeader = useMemo(
    () => headers.find((header) => header.fieldName === "linkedin_url"),
    [headers],
  );

  const missingLinkedInRows = useMemo(() => {
    if (!linkedinHeader || importType !== "linkedinLead") {
      return [];
    }

    return data.filter((row) => {
      const value = row[linkedinHeader.headerName];
      if (value === null || value === undefined) {
        return true;
      }
      const urlString = String(value).trim();
      if (urlString.length === 0) {
        return true;
      }
      // Check if it's a valid LinkedIn profile URL
      return !isValidLinkedInProfileUrl(urlString);
    });
  }, [data, linkedinHeader, importType]);

  const hasMissingLinkedInRows =
    importType === "linkedinLead" && missingLinkedInRows.length > 0;

  const totalContacts = data.length;
  const missingCount = missingLinkedInRows.length;
  const validCount = Math.max(totalContacts - missingCount, 0);
  const hasValidContacts = validCount > 0;

  const handleExcludeMissingLinkedInRows = (event?: MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    if (!linkedinHeader) {
      return;
    }

    const filtered = data.filter((row) => {
      const value = row[linkedinHeader.headerName];
      if (value === null || value === undefined) {
        return false;
      }

      const urlString = String(value).trim();
      if (urlString.length === 0) {
        return false;
      }

      // Only keep rows with valid LinkedIn profile URLs
      return isValidLinkedInProfileUrl(urlString);
    });

    setData(filtered);
  };

  // Define columns for reference, not used directly in this component but useful for documentation
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const columns: ColumnDef<TableRowData, string>[] = [
    columnHelper.accessor("headerName", {
      header: "CSV Column (Source)",
      cell: (info) => {
        const value = info.getValue();
        return <div>{value}</div>;
      },
    }),
    columnHelper.accessor("sampleValue", {
      header: "Sample Value",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("mapToValue", {
      header: "Map To (Destination)",
      cell: (info) => {
        const row = info.row.original;
        const isDefaultField = defaultColumns.some(
          (col) => col.value === row.mapToValue,
        );
        const selectedLabel = isDefaultField
          ? defaultColumns.find((col) => col.value === row.mapToValue)?.label
          : row.mapToValue === "skip"
            ? "Do not import"
            : row.mapToValue === "custom"
              ? "Save as custom field"
              : row.mapToValue;

        return (
          <Select
            value={row.mapToValue as string}
            onValueChange={(value) =>
              handleMappingChange(row.index as number, value)
            }>
            <SelectTrigger className="w-full border border-zinc-800 bg-zinc-900 text-white focus:border-emerald-500">
              <SelectValue>
                <div className="flex items-center">
                  <span>{selectedLabel}</span>
                  {isDefaultField && (
                    <span className="ml-2 inline-flex items-center rounded-md bg-emerald-600/30 px-1.5 py-0.5 text-xs font-semibold text-emerald-300">
                      <Tag className="mr-1 inline-block h-3 w-3" />
                      default
                    </span>
                  )}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-zinc-900">
              <SelectItem
                value="skip"
                className="!bg-zinc-900 !text-zinc-400 duration-200 hover:!bg-zinc-700 hover:!text-white">
                Do not import
              </SelectItem>
              {defaultColumns.map((col) => (
                <SelectItem
                  key={col.value}
                  value={col.value}
                  className="!bg-zinc-900 !text-zinc-400 duration-200 hover:!bg-zinc-700 hover:!text-white">
                  {col.label}
                </SelectItem>
              ))}
              {allowCustomFields && (
                <SelectItem
                  value="custom"
                  className="!bg-zinc-900 !text-zinc-400 duration-200 hover:!bg-zinc-700 hover:!text-white">
                  Save as custom field
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        );
      },
    }),
  ];

  return (
    <div>
      <h3 className="mb-6 text-xl font-semibold">Map CSV Columns</h3>
      <p className="mb-2 text-zinc-300">
        We've detected columns from your CSV. Please map them to the appropriate
        fields in our system.
      </p>
      <p className="mb-6 text-sm text-zinc-400">
        The columns highlighted in green are recommended default mappings. You
        can change these mappings using the dropdown in the "Map To" column.
      </p>

      {error &&
        (renderError ? (
          renderError(error)
        ) : (
          <div className="mb-4 rounded-md border border-red-800 bg-red-900/20 p-3 text-sm text-red-300">
            <AlertCircle className="mr-2 inline-block h-4 w-4" />
            {error.message}
          </div>
        ))}

      {hasMissingLinkedInRows && linkedinHeader && (
        <Alert className="mb-6 rounded-2xl border border-amber-300/40 bg-amber-100/15 text-amber-50 shadow-lg shadow-black/10 backdrop-blur-sm">
          <div className="flex items-start gap-4">
            <div className="mt-1 rounded-full bg-amber-200/25 p-2">
              <AlertCircle className="h-5 w-5 text-amber-100" />
            </div>
            <div className="flex-1 space-y-2">
              <AlertTitle className="text-base font-semibold text-amber-50">
                {hasValidContacts
                  ? "⚠️ Some contacts have invalid LinkedIn URLs"
                  : "⚠️ All contacts have invalid LinkedIn URLs"}
              </AlertTitle>
              <AlertDescription className="text-sm leading-relaxed text-amber-50/80">
                {hasValidContacts ? (
                  <>
                    We found {totalContacts} contact
                    {totalContacts === 1 ? "" : "s"}, but only {validCount} have
                    LinkedIn profiles. Other links are not valid LinkedIn profile links.
                    To continue, exclude the remaining {missingCount} contact
                    {missingCount === 1 ? "" : "s"} without valid LinkedIn URLs.
                  </>
                ) : (
                  <>
                    All {totalContacts} contact
                    {totalContacts === 1 ? "" : "s"} in this list have invalid or missing
                    LinkedIn URLs. Please upload or map a list with valid LinkedIn
                    profile URLs to proceed.
                  </>
                )}
              </AlertDescription>
              <div className="text-xs text-amber-50/70">
                <ContactListDialog
                  contacts={missingLinkedInRows}
                  buttonText="View rows with invalid URLs"
                  title="Rows with invalid LinkedIn URLs"
                  description="Review the contacts that don't have valid LinkedIn profile URLs."
                  buttonClassName="px-0 text-xs text-amber-200 underline hover:text-amber-100"
                />
              </div>
              {hasValidContacts && (
                <div className="pt-1">
                  <Button
                    type="button"
                    size="sm"
                    onClick={(event) => handleExcludeMissingLinkedInRows(event)}
                    className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/80 px-4 py-2 text-sm font-medium text-amber-950 transition-all duration-200 hover:border-amber-200 hover:bg-amber-300">
                    Exclude {missingCount} missing row
                    {missingCount === 1 ? "" : "s"} and continue
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Alert>
      )}

      <div className="overflow-x-auto rounded border border-zinc-800">
        <table className="min-w-full divide-y divide-zinc-800">
          <thead className="bg-gradient-to-b from-[rgba(30,30,35,0.8)] to-[rgba(20,20,25,0.9)]">
            <tr className="hover:bg-transparent">
              <th className="min-w-[200px] max-w-[300px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                CSV Column (Source)
              </th>
              <th className="min-w-[200px] max-w-[300px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                Map To (Destination)
              </th>
              <th className="min-w-[200px] max-w-[300px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                Sample Value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 bg-zinc-900/20">
            {sortedTableData.map((row) => {
              const isDefaultField = defaultColumns.some(
                (col) => col.value === row.mapToValue,
              );
              return (
                <tr
                  key={row.index}
                  className={
                    isDefaultField
                      ? "bg-emerald-900/10"
                      : "hover:bg-[#3c3c461a]"
                  }>
                  <td className="!white-space-normal min-w-[200px] max-w-[300px] px-4 py-3 text-sm text-zinc-300">
                    <div className="flex w-full items-center justify-between rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-white">
                      <div className="flex items-center">
                        <span>{row.headerName}</span>
                      </div>
                    </div>
                  </td>
                  <td className="!white-space-normal min-w-[200px] max-w-[300px] px-4 py-3 text-sm text-zinc-300">
                    <Select
                      value={row.mapToValue}
                      onValueChange={(value) =>
                        handleMappingChange(row.index, value)
                      }>
                      <SelectTrigger
                        className={`w-full border ${isDefaultField ? "border-emerald-800" : "border-zinc-800"} bg-zinc-900 text-white focus:border-emerald-500`}>
                        <SelectValue>
                          <div className="flex items-center">
                            {isDefaultField ? (
                              <>
                                <span>
                                  {defaultColumns.find(
                                    (col) => col.value === row.mapToValue,
                                  )?.label || row.mapToValue}
                                </span>
                                <span className="ml-2 inline-flex items-center rounded-md bg-emerald-600/30 px-1.5 py-0.5 text-xs font-semibold text-emerald-300">
                                  <Tag className="mr-1 inline-block h-3 w-3" />
                                  default
                                </span>
                              </>
                            ) : (
                              <span>
                                {row.mapToValue === "skip"
                                  ? "Do not import"
                                  : row.mapToValue === "custom"
                                    ? "Save as custom field"
                                    : row.mapToValue}
                              </span>
                            )}
                          </div>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900">
                        <SelectItem
                          value="skip"
                          className="!bg-zinc-900 !text-zinc-400 duration-200 hover:!bg-zinc-700 hover:!text-white">
                          Do not import
                        </SelectItem>
                        {defaultColumns.map((col) => (
                          <SelectItem
                            key={col.value}
                            value={col.value}
                            className="!bg-zinc-900 !text-zinc-400 duration-200 hover:!bg-zinc-700 hover:!text-white">
                            {col.label}
                          </SelectItem>
                        ))}
                        {allowCustomFields && (
                          <SelectItem
                            value="custom"
                            className="!bg-zinc-900 !text-zinc-400 duration-200 hover:!bg-zinc-700 hover:!text-white">
                            Save as custom field
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="!white-space-normal min-w-[200px] max-w-[300px] px-4 py-3 text-sm text-zinc-300">
                    <p className="line-clamp-2">{row.sampleValue}</p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex justify-between">
        <Button
          type="button"
          onClick={() => setStep(1)}
          className="rounded-md border-0 bg-zinc-800 px-6 py-2 text-sm font-medium transition-colors hover:bg-zinc-700">
          Back
        </Button>
        <Button
          type="button"
          onClick={() => setStep(3)}
          disabled={
            (!!error &&
              error.type !== "invalid_domains" &&
              error.type !== "duplicate_domains") ||
            hasMissingLinkedInRows
          }
          className="rounded-md border-0 bg-emerald-600 px-6 py-2">
          Continue
        </Button>
      </div>

      <div className="mt-4 rounded-md border border-zinc-800 bg-zinc-900/30 p-4">
        <h4 className="mb-2 text-sm font-medium text-zinc-300">Quick Tips:</h4>
        <ul className="list-disc space-y-1 pl-5 text-xs text-zinc-400">
          <li>Fields highlighted in green are recommended default mappings</li>
          <li>
            Use the "Map To" dropdown to select where each CSV column should be
            imported
          </li>
          <li>
            Select "Do not import" for CSV columns you don't want to include
          </li>
          {allowCustomFields && (
            <li>
              Choose "Save as custom field" to create new custom fields from
              your CSV data
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default ColumnMappingStep;
