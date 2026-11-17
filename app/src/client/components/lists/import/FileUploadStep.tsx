"use client";
import React, { useState } from "react";
import { UploadCloud, Check } from "lucide-react";
import { Button } from "../../ui/button";
import { ImportType, StepProps } from "./EntityImportContainer";
import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import Papa from "papaparse";
import { SelectOption } from "@/client/components/forms/components/Select";
import { useSubscriptionLimitWarningModal } from "../../modals/subscription-limit-warning/hooks/useSubscriptionLimitWarningModal";
import { ValidationError } from "./ContactImport";
import { normalizeDomainCsvData } from "@/client/utils/domainImport";

interface CSVRow extends Record<string, unknown> {
  [key: string]: unknown;
}

interface ExtendedStepProps extends StepProps {
  setData: (data: CSVRow[]) => void;
  setHeaders: (headers: { headerName: string; fieldName: string }[]) => void;
  defaultColumns: SelectOption<string>[];
  allowCustomFields: boolean;
  title?: string;
  onValidateData?: (
    data: CSVRow[],
    columns: { headerName: string; fieldName: string }[],
  ) => Promise<ValidationError | null | undefined>;
  setError: (error: ValidationError | null) => void;
  dataProcessor?: (
    data: CSVRow[],
    headers: { headerName: string; fieldName: string }[],
  ) => CSVRow[];
  type: ImportType;
}

const FileUploadStep: React.FC<ExtendedStepProps> = ({
  formik,
  fileInputRef,
  file,
  setStep,
  setFile,
  setData,
  setHeaders,
  defaultColumns,
  allowCustomFields,
  title,
  onValidateData,
  setError,
  dataProcessor,
  type,
}) => {
  const [dragActive, setDragActive] = useState(false);

  const { data: subscriptionData } = useQuery(subscriptionApi.current);

  const isDisable =
    !formik.values.name.trim() || !!formik.values.error || !!formik.errors.name;

  const { open: openModal, close: closeModal } =
    useSubscriptionLimitWarningModal();

  const checkSubscriptionLimit = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rowCount = results.data.length;

        const currentUsage =
          subscriptionData?.usage?.uploaded_contacts_per_month || 0;
        const limit =
          subscriptionData?.credits?.uploaded_contacts_per_month || 0;

        // Only show limit warning for Import Contacts tab
        const isContactImport = title === "Import Contacts";

        if (isContactImport && currentUsage + rowCount > limit) {
          openModal({
            currentUsage:
              subscriptionData?.usage?.uploaded_contacts_per_month || 0,
            limit: subscriptionData?.credits?.uploaded_contacts_per_month || 0,
            csvRowCount: rowCount || 0,
          });
          setFile(null);
          setData([]);
          setHeaders([]);
        } else {
          closeModal();
          handleFileUpload(file);
        }
      },
    });
  };

  const handleFileUpload = (file: File) => {
    setFile(file);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = (
          type === "domain" ? normalizeDomainCsvData(results) : results.data
        ) as CSVRow[];

        const validCsvHeaders = Object.keys(parsedData[0] || {}).filter(
          (col) => col && !/^(_\d+|\d+)$/.test(col),
        );

        const initialHeaders = validCsvHeaders.reduce(
          (acc, headerName) => {
            const headerMappings: Record<string, string> = {
              url: "linkedin_url",
              linkedin: "linkedin_url",
              linkedinurl: "linkedin_url",
              linkedinprofileurl: "linkedin_url",
              profileurl: "linkedin_url",
              "linkedin profile url": "linkedin_url",
              "linkedin url": "linkedin_url",

              firstname: "first_name",
              "first name": "first_name",
              first: "first_name",
              lastname: "last_name",
              "last name": "last_name",
              last: "last_name",
              name: "name",
              fullname: "name",
              "full name": "name",

              email: "email",
              emailaddress: "email",
              "email address": "email",

              company: "company_name",
              companyname: "company_name",
              "company name": "company_name",
              organization: "company_name",

              position: "job_title",
              job: "job_title",
              jobtitle: "job_title",
              "job title": "job_title",
              title: "job_title",

              phone: "phone_number",
              phonenumber: "phone_number",
              "phone number": "phone_number",
              mobile: "phone_number",
              cell: "phone_number",

              website: "website_url",
              websiteurl: "website_url",
              "website url": "website_url",
              domain: "domain",

              country: "country",
              location: "country",
            };

            const normalizedHeaderName = headerName
              .replace(/[_\s]/g, "")
              .toLowerCase();

            let matchedValue = headerMappings[normalizedHeaderName];

            if (!matchedValue) {
              const matchingDefaultColumn = defaultColumns.find((col) => {
                const normalizedColumnLabel = col.label
                  .replace(/\s+/g, "")
                  .toLowerCase();

                if (normalizedHeaderName === normalizedColumnLabel) {
                  return true;
                }

                return (
                  normalizedHeaderName.startsWith(normalizedColumnLabel) ||
                  normalizedColumnLabel.startsWith(normalizedHeaderName)
                );
              });

              if (matchingDefaultColumn) {
                matchedValue = matchingDefaultColumn.value;
              }
            }

            const fieldAlreadyExists =
              matchedValue &&
              acc.find((header) => header.fieldName === matchedValue);

            if (allowCustomFields) {
              const fieldName =
                fieldAlreadyExists || !matchedValue ? "custom" : matchedValue;

              acc.push({
                headerName,
                fieldName,
              });
            } else {
              acc.push({
                headerName,
                fieldName: matchedValue || "skip",
              });
            }

            return acc;
          },
          [] as { headerName: string; fieldName: string }[],
        );

        setHeaders(initialHeaders);

        setData(
          dataProcessor
            ? dataProcessor(parsedData, initialHeaders)
            : parsedData,
        );

        // Validate data after setting both data and headers
        if (onValidateData) {
          onValidateData(parsedData, initialHeaders).then((errorResult) => {
            if (errorResult) {
              setError(errorResult);
            } else {
              setError(null);
              setStep(2);
            }
          });
        } else {
          setStep(2);
        }
      },
    });
  };

  const handleFileSelectWithLimit = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.target.files && e.target.files[0] && formik.values.name.trim()) {
      checkSubscriptionLimit(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDropWithLimit = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (
      e.dataTransfer.files &&
      e.dataTransfer.files[0] &&
      formik.values.name.trim()
    ) {
      checkSubscriptionLimit(e.dataTransfer.files[0]);
    }
  };

  return (
    <>
      <div
        className={`rounded-lg border-2 border-dashed p-10 text-center transition-all ${
          dragActive
            ? "border-emerald-500 bg-emerald-500/10"
            : "border-zinc-700 hover:border-zinc-500"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDropWithLimit}>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".csv"
          onChange={handleFileSelectWithLimit}
          disabled={isDisable}
          tabIndex={-1}
        />
        <div
          className={`${isDisable ? "pointer-events-none opacity-50" : ""} `}>
          <UploadCloud className="mx-auto mb-4 h-12 w-12 text-zinc-400" />
          <p className="text-lg font-medium text-zinc-300">
            Drag & Drop your CSV file here
          </p>
          <p className="mb-4 mt-2 text-sm text-zinc-400">
            or click the button below to browse files
          </p>
          {file ? (
            <div className="mb-4 text-sm text-emerald-300">
              <Check className="mr-2 inline-block h-4 w-4" />
              File selected: <span className="font-medium">{file.name}</span>
              <div className="mt-3 flex justify-center">
                <Button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="h-auto border-0 bg-emerald-600 px-20 py-3.5 hover:bg-emerald-700"
                  disabled={isDisable}>
                  Change CSV
                </Button>
              </div>
            </div>
          ) : (
            <div className="relative inline-block">
              <Button
                type="button"
                className="h-auto rounded-md border-0 bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-700"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                disabled={isDisable}>
                Select CSV File
              </Button>
            </div>
          )}
        </div>

        {file && (
          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              onClick={() => setStep(2)}
              className={`rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium transition-colors hover:bg-emerald-700 ${
                isDisable ? "pointer-events-none opacity-50" : ""
              } `}>
              Continue
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default FileUploadStep;
