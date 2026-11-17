"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/client/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Dropzone } from "@/client/components/common/Dropzone";
import { Button } from "@/client/components/ui/button";
import { CsvRow, CsvHeader } from "@/common/models/api/lists";
import Papa from "papaparse";
import { useState } from "react";
import { Loader2, CheckCircle, X } from "lucide-react";
import log from "@/client/utils/log";

interface AddLeadsDomainUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDomainCsvReady: (
    includeData: CsvRow[],
    includeHeaders: CsvHeader[],
    excludeData?: CsvRow[],
    excludeHeaders?: CsvHeader[],
  ) => void | Promise<void>;
  stepNumber?: string;
  shouldResumeCampaign?: boolean;
  onShouldResumeCampaignChange?: (checked: boolean) => void;
  isCompleted?: boolean;
}

type UploadStep = "upload" | "mapping" | "review";

export function AddLeadsDomainUploadModal({
  isOpen,
  onClose,
  onDomainCsvReady,
  stepNumber,
  shouldResumeCampaign = false,
  onShouldResumeCampaignChange,
  isCompleted = false,
}: AddLeadsDomainUploadModalProps) {
  const [step, setStep] = useState<UploadStep>("upload");
  const [includeFile, setIncludeFile] = useState<File | null>(null);
  const [excludeFile, setExcludeFile] = useState<File | null>(null);
  const [includeData, setIncludeData] = useState<CsvRow[]>([]);
  const [includeHeaders, setIncludeHeaders] = useState<CsvHeader[]>([]);
  const [excludeData, setExcludeData] = useState<CsvRow[]>([]);
  const [excludeHeaders, setExcludeHeaders] = useState<CsvHeader[]>([]);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setIncludeFile(null);
    setExcludeFile(null);
    setIncludeData([]);
    setIncludeHeaders([]);
    setExcludeData([]);
    setExcludeHeaders([]);
    setError(null);
    setProcessing(false);
    setStep("upload");
  };

  const handleIncludeFileUpload = (f: File) => {
    setProcessing(true);
    setIncludeFile(f);
    setError(null);
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as CsvRow[];
        const csvHeaders = results.meta.fields || [];
        if (parsedData.length === 0) {
          setError("The include CSV file is empty");
          setProcessing(false);
          return;
        }
        const mappedHeaders: CsvHeader[] = csvHeaders.map((header) => {
          const h = header.trim().toLowerCase();
          let fieldName = "skip";
          if (h === "domain" || h === "website" || h === "website_url") {
            fieldName = "domain";
          } else if (
            h === "company" ||
            h === "company_name" ||
            h === "companyname"
          ) {
            fieldName = "company_name";
          } else if (h === "linkedin" || h === "linkedin_url") {
            fieldName = "company_linkedin_url";
          }
          return { headerName: header, fieldName };
        });
        setIncludeData(parsedData);
        setIncludeHeaders(mappedHeaders);
        setProcessing(false);
      },
      error: (err) => {
        log.error("CSV parse error", { err });
        setError("Failed to parse include CSV file");
        setProcessing(false);
      },
    });
  };

  const handleExcludeFileUpload = (f: File) => {
    setProcessing(true);
    setExcludeFile(f);
    setError(null);
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as CsvRow[];
        const csvHeaders = results.meta.fields || [];
        if (parsedData.length === 0) {
          setError("The exclude CSV file is empty");
          setProcessing(false);
          return;
        }
        const mappedHeaders: CsvHeader[] = csvHeaders.map((header) => {
          const h = header.trim().toLowerCase();
          let fieldName = "skip";
          if (h === "domain" || h === "website" || h === "website_url") {
            fieldName = "domain";
          } else if (
            h === "company" ||
            h === "company_name" ||
            h === "companyname"
          ) {
            fieldName = "company_name";
          } else if (h === "linkedin" || h === "linkedin_url") {
            fieldName = "company_linkedin_url";
          }
          return { headerName: header, fieldName };
        });
        setExcludeData(parsedData);
        setExcludeHeaders(mappedHeaders);
        setProcessing(false);
      },
      error: (err) => {
        log.error("CSV parse error", { err });
        setError("Failed to parse exclude CSV file");
        setProcessing(false);
      },
    });
  };

  const handleConfirm = async () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    await onDomainCsvReady(
      includeData,
      includeHeaders,
      excludeData.length > 0 ? excludeData : undefined,
      excludeHeaders.length > 0 ? excludeHeaders : undefined,
    );
    reset();
    onClose();
  };

  const mappingOptions = [
    { label: "Skip", value: "skip" },
    { label: "Domain", value: "domain" },
    { label: "Company Name", value: "company_name" },
    { label: "Company LinkedIn URL", value: "company_linkedin_url" },
  ];

  const handleIncludeMappingChange = (index: number, fieldName: string) => {
    const newHeaders = [...includeHeaders];
    newHeaders[index].fieldName = fieldName as string;
    setIncludeHeaders(newHeaders);
  };

  const handleExcludeMappingChange = (index: number, fieldName: string) => {
    const newHeaders = [...excludeHeaders];
    newHeaders[index].fieldName = fieldName as string;
    setExcludeHeaders(newHeaders);
  };

  const renderUpload = () => (
    <>
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-medium text-white">
                Include Domains (Required)
              </h3>
              <p className="text-sm text-zinc-400">
                Upload a CSV file containing domains you want to include in your
                campaign.
              </p>
            </div>

            {!includeFile ? (
              <Dropzone
                accept=".csv"
                onFileSelect={handleIncludeFileUpload}
                title="Drag & Drop your include CSV file here"
                className="min-h-[120px]"
              />
            ) : (
              <div className="rounded-lg border border-zinc-800 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                    <span className="font-medium">{includeFile.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      setIncludeFile(null);
                      setIncludeData([]);
                      setIncludeHeaders([]);
                    }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 text-sm text-zinc-400">
                  {includeData.length} rows detected
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-medium text-white">
                Exclude Domains (Optional)
              </h3>
              <p className="text-sm text-zinc-400">
                Upload a CSV file containing domains you want to exclude from
                your campaign.
              </p>
            </div>

            {!excludeFile ? (
              <Dropzone
                accept=".csv"
                onFileSelect={handleExcludeFileUpload}
                title="Drag & Drop your exclude CSV file here"
                className="min-h-[120px]"
              />
            ) : (
              <div className="rounded-lg border border-zinc-800 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                    <span className="font-medium">{excludeFile.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      setExcludeFile(null);
                      setExcludeData([]);
                      setExcludeHeaders([]);
                    }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 text-sm text-zinc-400">
                  {excludeData.length} rows detected
                </div>
              </div>
            )}
          </div>
        </div>

        {processing && (
          <div className="flex flex-col items-center justify-center p-4">
            <Loader2 className="mb-2 h-8 w-8 animate-spin text-zinc-400" />
            <p className="text-zinc-300">Processing CSV file...</p>
          </div>
        )}
      </div>

      {isCompleted && onShouldResumeCampaignChange && (
        <div className="mt-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                This campaign is completed. Adding new leads will require
                resuming the campaign.
              </h3>
              <div className="mt-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="resumeCampaign"
                    checked={shouldResumeCampaign}
                    onChange={(e) =>
                      onShouldResumeCampaignChange(e.target.checked)
                    }
                    className="rounded border-gray-300"
                  />
                  <label
                    htmlFor="resumeCampaign"
                    className="ml-2 text-sm text-yellow-700">
                    Yes, resume this campaign with new leads
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={processing || includeData.length === 0}
          onClick={() => setStep("mapping")}>
          Next
        </Button>
      </DialogFooter>
    </>
  );

  const renderMapping = () => (
    <>
      <div className="space-y-6">
        {includeData.length > 0 && (
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-medium text-white">
                Map Include Domains Columns
              </h3>
              <p className="mb-4 text-sm text-zinc-400">
                Map your CSV columns to the appropriate domain fields.
              </p>
            </div>

            <div className="max-h-[40vh] overflow-auto">
              {includeHeaders.map((h, idx) => (
                <div
                  key={h.headerName}
                  className="mb-3 flex items-center gap-4">
                  <div className="w-1/2 break-all text-sm text-zinc-300">
                    {h.headerName}
                  </div>
                  <div className="w-1/2">
                    <Select
                      value={h.fieldName}
                      onValueChange={(val) =>
                        handleIncludeMappingChange(idx, val)
                      }>
                      <SelectTrigger>
                        <SelectValue placeholder="Select field" />
                      </SelectTrigger>
                      <SelectContent>
                        {mappingOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {excludeData.length > 0 && (
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 font-medium text-white">
                Map Exclude Domains Columns
              </h3>
              <p className="mb-4 text-sm text-zinc-400">
                Map your CSV columns to the appropriate domain fields.
              </p>
            </div>

            <div className="max-h-[40vh] overflow-auto">
              {excludeHeaders.map((h, idx) => (
                <div
                  key={h.headerName}
                  className="mb-3 flex items-center gap-4">
                  <div className="w-1/2 break-all text-sm text-zinc-300">
                    {h.headerName}
                  </div>
                  <div className="w-1/2">
                    <Select
                      value={h.fieldName}
                      onValueChange={(val) =>
                        handleExcludeMappingChange(idx, val)
                      }>
                      <SelectTrigger>
                        <SelectValue placeholder="Select field" />
                      </SelectTrigger>
                      <SelectContent>
                        {mappingOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => setStep("upload")}>
          Back
        </Button>
        <Button onClick={() => setStep("review")}>Next</Button>
      </DialogFooter>
    </>
  );

  const renderReview = () => (
    <>
      <div className="space-y-4">
        <div>
          <h3 className="mb-2 font-medium text-white">
            Review Your Domain Lists
          </h3>
          <p className="mb-4 text-sm text-zinc-400">
            Review the files you're about to upload to your campaign.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-800 p-4">
            <h4 className="mb-2 font-medium text-green-500">Include Domains</h4>
            <p className="text-sm text-zinc-400">
              {includeFile?.name} - {includeData.length} domains
            </p>
          </div>

          {excludeData.length > 0 && (
            <div className="rounded-lg border border-zinc-800 p-4">
              <h4 className="mb-2 font-medium text-red-500">Exclude Domains</h4>
              <p className="text-sm text-zinc-400">
                {excludeFile?.name} - {excludeData.length} domains
              </p>
            </div>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => setStep("mapping")}>
          Back
        </Button>
        <Button disabled={submitting} onClick={handleConfirm}>
          {submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          {submitting ? "Adding..." : "Add Domains"}
        </Button>
      </DialogFooter>
    </>
  );

  const getStepContent = () => {
    switch (step) {
      case "upload":
        return renderUpload();
      case "mapping":
        return renderMapping();
      case "review":
        return renderReview();
      default:
        return renderUpload();
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case "upload":
        return "Upload Domain CSV Files";
      case "mapping":
        return "Map CSV Columns";
      case "review":
        return "Review Domain Lists";
      default:
        return "Upload Domain CSV";
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case "upload":
        return "Upload CSV files containing domains to include and optionally exclude from your campaign";
      case "mapping":
        return "Map CSV columns to domain fields for each file";
      case "review":
        return "Review your domain lists before adding to campaign";
      default:
        return "Upload and map domain CSV files";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {stepNumber ? `${stepNumber}. ${getStepTitle()}` : getStepTitle()}
          </DialogTitle>
          <DialogDescription>{getStepDescription()}</DialogDescription>
        </DialogHeader>
        {getStepContent()}
      </DialogContent>
    </Dialog>
  );
}
