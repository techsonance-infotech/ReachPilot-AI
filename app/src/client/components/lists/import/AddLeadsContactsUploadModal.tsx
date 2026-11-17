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

interface AddLeadsContactsUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCsvReady: (data: CsvRow[], headers: CsvHeader[]) => void | Promise<void>;
  stepNumber?: string;
  shouldResumeCampaign?: boolean;
  onShouldResumeCampaignChange?: (checked: boolean) => void;
  isCompleted?: boolean;
}

export function AddLeadsContactsUploadModal({
  isOpen,
  onClose,
  onCsvReady,
  stepNumber,
  shouldResumeCampaign = false,
  onShouldResumeCampaignChange,
  isCompleted = false,
}: AddLeadsContactsUploadModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<CsvHeader[]>([]);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setFile(null);
    setData([]);
    setHeaders([]);
    setError(null);
    setProcessing(false);
    setStep(1);
  };

  const handleFileUpload = (f: File) => {
    setProcessing(true);
    setFile(f);
    setError(null);
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as CsvRow[];
        const csvHeaders = results.meta.fields || [];
        if (parsedData.length === 0) {
          setError("The CSV file is empty");
          setProcessing(false);
          return;
        }
        const mappedHeaders: CsvHeader[] = csvHeaders.map((header) => {
          const h = header.trim().toLowerCase();
          let fieldName = "skip";
          if (h === "email") {
            fieldName = "email";
          } else if (h === "first_name" || h === "firstname") {
            fieldName = "first_name";
          } else if (h === "last_name" || h === "lastname") {
            fieldName = "last_name";
          } else if (h === "name") {
            fieldName = "name";
          } else if (
            h === "company" ||
            h === "company_name" ||
            h === "companyname"
          ) {
            fieldName = "company_name";
          } else if (h === "linkedin" || h === "linkedin_url") {
            fieldName = "linkedin_url";
          } else if (h === "job_title" || h === "jobtitle" || h === "title") {
            fieldName = "job_title";
          } else if (h === "phone" || h === "phone_number") {
            fieldName = "phone_number";
          } else if (h === "website" || h === "website_url") {
            fieldName = "website_url";
          } else if (h === "country") {
            fieldName = "country";
          }
          return { headerName: header, fieldName };
        });
        setData(parsedData);
        setHeaders(mappedHeaders);
        setProcessing(false);
        setStep(2);
      },
      error: (err) => {
        log.error("CSV parse error", { err });
        setError("Failed to parse CSV file");
        setProcessing(false);
      },
    });
  };

  const handleConfirm = async () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    await onCsvReady(data, headers);
    reset();
    onClose();
  };

  const mappingOptions = [
    { label: "Skip", value: "skip" },
    { label: "Email", value: "email" },
    { label: "First Name", value: "first_name" },
    { label: "Last Name", value: "last_name" },
    { label: "Name", value: "name" },
    { label: "Company Name", value: "company_name" },
    { label: "LinkedIn", value: "linkedin_url" },
    { label: "Job Title", value: "job_title" },
    { label: "Phone Number", value: "phone_number" },
    { label: "Website", value: "website_url" },
    { label: "Country", value: "country" },
  ];

  const handleMappingChange = (index: number, fieldName: string) => {
    const newHeaders = [...headers];
    newHeaders[index].fieldName = fieldName as string;
    setHeaders(newHeaders);
  };

  const renderStep1 = () => (
    <>
      {!file ? (
        <Dropzone
          accept=".csv"
          onFileSelect={handleFileUpload}
          title="Drag & Drop your CSV file here"
          className="mb-4 mt-4"
        />
      ) : (
        <div className="mt-4">
          {processing ? (
            <div className="flex flex-col items-center justify-center p-4">
              <Loader2 className="mb-2 h-8 w-8 animate-spin text-zinc-400" />
              <p className="text-zinc-300">Processing CSV file...</p>
            </div>
          ) : (
            <div className="rounded-lg border border-zinc-800 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                  <span className="font-medium">{file.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={reset}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 text-sm text-zinc-400">
                {data.length} rows detected
              </div>
            </div>
          )}
        </div>
      )}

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
          disabled={processing || data.length === 0}
          onClick={() => setStep(2)}>
          Next
        </Button>
      </DialogFooter>
    </>
  );

  const renderStep2 = () => (
    <>
      <div className="max-h-[60vh] overflow-auto">
        {headers.map((h, idx) => (
          <div key={h.headerName} className="mb-3 flex items-center gap-4">
            <div className="w-1/2 break-all text-sm text-zinc-300">
              {h.headerName}
            </div>
            <div className="w-1/2">
              <Select
                value={h.fieldName}
                onValueChange={(val) => handleMappingChange(idx, val)}>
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
      <DialogFooter>
        <Button variant="outline" onClick={() => setStep(1)}>
          Back
        </Button>
        <Button disabled={submitting} onClick={handleConfirm}>
          {submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          {submitting ? "Adding..." : "Add Leads"}
        </Button>
      </DialogFooter>
    </>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {stepNumber ? `${stepNumber} - ` : ""}
            {step === 1
              ? "Upload a CSV file containing contacts"
              : "Map CSV columns"}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Upload a CSV file containing contacts"
              : "Map CSV columns"}
          </DialogDescription>
        </DialogHeader>
        {step === 1 ? renderStep1() : renderStep2()}
      </DialogContent>
    </Dialog>
  );
}
