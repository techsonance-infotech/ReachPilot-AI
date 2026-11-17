"use client";
import { useState, useRef, ReactNode } from "react";
import { ListCreationForm } from "@/client/components/forms/list/ListCreationForm";
import { ListFormSchema } from "@/client/components/forms/list/ListCreationForm";
import { SelectOption } from "@/client/components/forms/components/Select";
import { AlertCircle, Download } from "lucide-react";
import { CsvRow, CsvHeader } from "@/common/models/api/lists";
import StepsWizard from "../../common/stepWizard/StepWizard";
import ColumnMappingStep from "./ColumnMappingStep";
import FileUploadStep from "./FileUploadStep";
import ReviewStep from "./ReviewStep";
import { FormikProps } from "formik";
import { ValidationError } from "./ContactImport";
import { useRouter } from "next/navigation";
import Link from "next/link";

export type ImportType = "domain" | "contact" | "linkedinLead";

export interface EntityImportProps {
  title: string;
  exampleCsvFileUrl: string;
  formik: FormikProps<ListFormSchema>;
  listCreationFormNamePlaceholder?: string;
  defaultColumns: SelectOption<string>[];
  onImport: (data: CsvRow[], headers: CsvHeader[]) => Promise<void | string>;
  onValidateData?: (
    data: CsvRow[],
    columns: CsvHeader[],
  ) => Promise<ValidationError | null | undefined>;
  allowCustomFields?: boolean;
  renderError?: (error: ValidationError | null) => ReactNode;
  dataProcessor?: (data: CsvRow[], headers: CsvHeader[]) => CsvRow[];
  type: ImportType;
}

export interface StepProps {
  data: CsvRow[];
  headers: CsvHeader[];
  file: File | null;
  error: ValidationError | null;
  isImporting: boolean;
  isSuccess: boolean;
  redirectUrl: string | null;
  formik: FormikProps<ListFormSchema>;
  defaultColumns: SelectOption<string>[];
  exampleCsvFileUrl: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  allowCustomFields: boolean;
  renderError?: (error: ValidationError | null) => ReactNode;
  setStep: (step: 1 | 2 | 3) => void;
  setFile: (file: File | null) => void;
  setError: (error: ValidationError | null) => void;
  setHeaders: (headers: CsvHeader[]) => void;
  setData: (data: CsvRow[]) => void;
  handleMappingChange: (index: number, fieldName: string) => void;
  handleImport: () => Promise<void>;
  onValidateData?: (
    data: CsvRow[],
    columns: CsvHeader[],
  ) => Promise<ValidationError | null | undefined>;
  type: ImportType;
}

export function EntityImportContainer({
  title,
  exampleCsvFileUrl,
  formik,
  defaultColumns = [],
  onImport,
  onValidateData,
  listCreationFormNamePlaceholder,
  allowCustomFields = false,
  renderError,
  dataProcessor,
  type,
}: EntityImportProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<CsvHeader[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<ValidationError | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

  const handleMappingChange = (index: number, fieldName: string) => {
    const newHeaders = [...headers];
    newHeaders[index].fieldName = fieldName;
    setHeaders(newHeaders);

    if (onValidateData) {
      onValidateData(data, newHeaders).then((errorResult) => {
        if (errorResult) {
          setError(errorResult);
        } else {
          setError(null);
        }
      });
    }
  };

  const handleImport = async () => {
    setIsImporting(true);
    setIsSuccess(false);
    try {
      const resultUrl = await onImport(data, headers);
      setIsSuccess(true);

      if (resultUrl && typeof resultUrl === "string") {
        setRedirectUrl(resultUrl);

        setTimeout(() => {
          router.push(resultUrl);
        }, 2000);
      }

      setTimeout(() => {
        setFile(null);
        setData([]);
        setHeaders([]);
        setStep(1);
        setError(null);
        setIsSuccess(false);
      }, 2500);
    } catch (error) {
      if (error instanceof Error) {
        setError({
          type: "custom",
          message: error.message,
        });
      } else {
        setError({
          type: "custom",
          message: "An error occurred during import",
        });
      }
    } finally {
      setIsImporting(false);
    }
  };

  const stepProps = {
    type,
    data,
    headers,
    file,
    error,
    isImporting,
    isSuccess,
    redirectUrl,
    formik,
    defaultColumns,
    exampleCsvFileUrl,
    fileInputRef,
    allowCustomFields,
    renderError,
    setStep,
    setFile,
    setError,
    setHeaders,
    setData,
    handleMappingChange,
    handleImport,
    onValidateData,
    dataProcessor,
  };

  return (
    <>
      <StepsWizard
        steps={[
          { id: 1, label: "Upload" },
          { id: 2, label: "Map Columns" },
          { id: 3, label: "Import" },
        ]}
        StepContainerClassName="!max-w-[800px]"
        stepMainContainer="!p-0"
        currentStep={step}
      />
      <div className="rounded-lg border border-[#3f3f4680] bg-[#18181b99] p-8 shadow-md">
        {step === 1 && (
          <>
            <h2 className="mb-6 text-center text-xl font-semibold">{title}</h2>

            <div className="mb-8">
              <h3 className="mb-4 border-b border-zinc-800 pb-2 text-lg font-medium text-zinc-200">
                1. Enter List Name<span className="text-red-500">*</span>
              </h3>
              <ListCreationForm
                formik={formik}
                namePlaceholder={listCreationFormNamePlaceholder}
              />
            </div>

            <div>
              <h3 className="mb-4 flex items-center text-lg font-medium text-zinc-200">
                <span>2. Upload CSV</span>
                <Link
                  href={exampleCsvFileUrl}
                  className="ml-3 flex items-center text-sm text-white underline"
                  target="_blank">
                  <span className="text-xs">(</span>
                  <Download className="mx-0.5 h-3.5 w-3.5" />
                  <span>download sample CSV</span>
                  <span className="text-xs">)</span>
                </Link>
              </h3>
              {type === "contact" && (
                <>
                  <p className="mb-4 text-sm text-zinc-400">
                    Required Columns:{" "}
                    <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      first_name
                    </span>
                    ,{" "}
                    <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      last_name
                    </span>
                    ,{" "}
                    <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      email
                    </span>
                    ,{" "}
                    <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      linkedin_url
                    </span>
                    ,{" "}
                    <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      job_title
                    </span>{" "}
                    &{" "}
                    <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                      company_name
                    </span>
                    .
                  </p>
                  <p className="mb-4 text-sm text-zinc-400">
                    Optional Columns:{" "}
                    <span className="inline-flex items-center rounded-full bg-zinc-500/20 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                      website_url
                    </span>
                    ,{" "}
                    <span className="inline-flex items-center rounded-full bg-zinc-500/20 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                      phone
                    </span>
                    ,{" "}
                    <span className="inline-flex items-center rounded-full bg-zinc-500/20 px-2.5 py-0.5 text-xs font-medium text-zinc-300">
                      country
                    </span>
                    .
                  </p>
                </>
              )}
              {type === "contact" && (
                <p className="mb-4 text-xs text-zinc-500">
                  <strong>Note:</strong> If you are using this CSV list for
                  Suppression list, then only{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2 py-0.5 text-xs font-medium text-blue-300">
                    email
                  </span>{" "}
                  is used, so the rest of the columns can be some dummy data
                  (and not blank).
                </p>
              )}
              {type === "domain" && (
                <p className="mb-4 text-sm text-zinc-400">
                  Required Columns in the domain CSV is the{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    domain
                  </span>{" "}
                  column. Others (
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    company_name
                  </span>{" "}
                  and{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    company_linkedin_url
                  </span>
                  ) are optional.
                </p>
              )}
              {type === "linkedinLead" && (
                <p className="mb-4 text-sm text-zinc-400">
                  Required Columns:{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    linkedin_url
                  </span>
                  ,{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    first_name
                  </span>
                  ,{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    last_name
                  </span>
                  ,{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    email
                  </span>
                  ,{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    company_name
                  </span>
                  ,{" "}
                  <span className="inline-flex items-center rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    job_title
                  </span>
                  .
                </p>
              )}
              <FileUploadStep {...stepProps} title={title} />
            </div>
          </>
        )}

        {step === 2 && <ColumnMappingStep {...stepProps} />}
        {step === 3 && <ReviewStep {...stepProps} />}

        {!formik.values.name.trim() && step === 1 && (
          <div className="mt-4 text-center text-sm text-zinc-400">
            <AlertCircle className="mr-1 inline-block h-4 w-4 text-amber-500" />
            Please enter a list name before uploading
          </div>
        )}
      </div>
    </>
  );
}
