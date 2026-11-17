"use client";

import { useState, useEffect, useCallback } from "react";
import { z } from "zod";
import Papa from "papaparse";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/tabs";
import { Button } from "@/client/components/ui/button";
import { Progress } from "@/client/components/ui/progress";
import { Dropzone } from "@/client/components/common/Dropzone";
import {
  AlertCircle,
  CheckCircle,
  Download,
  HelpCircle,
  Loader2,
  X,
  Clock,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import log from "@/client/utils/log";
import toast from "react-hot-toast";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { useBulkJobTracker } from "./BulkJobTracker";
import { Badge } from "@/client/components/ui/badge";
import { queryClient } from "@/client/components/LayoutClient";

interface BulkMailboxUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface MailboxCsvRow {
  "IMAP Username": string;
  "IMAP Password": string;
  "IMAP Host": string;
  "IMAP Port": string;
  "SMTP Username": string;
  "SMTP Password": string;
  "SMTP Host": string;
  "SMTP Port": string;
  "Warmup Enabled": string;
}

interface ParsedMailboxRow {
  id: string;
  "IMAP Username": string;
  "IMAP Password": string;
  "IMAP Host": string;
  "IMAP Port": string;
  "SMTP Username": string;
  "SMTP Password": string;
  "SMTP Host": string;
  "SMTP Port": string;
  warmup: boolean;
}

const mailboxCsvSchema = z.object({
  "IMAP Username": z.string().min(1, "IMAP Username is required"),
  "IMAP Password": z.string().min(1, "IMAP Password is required"),
  "IMAP Host": z.string().min(1, "IMAP Host is required"),
  "IMAP Port": z.string().min(1, "IMAP Port is required"),
  "SMTP Username": z.string().min(1, "SMTP Username is required"),
  "SMTP Password": z.string().min(1, "SMTP Password is required"),
  "SMTP Host": z.string().min(1, "SMTP Host is required"),
  "SMTP Port": z.string().min(1, "SMTP Port is required"),
  "Warmup Enabled": z.string().transform((val) => val.toLowerCase() === "true"),
});

interface ProgressData {
  processed: number;
  total: number;
  successful: number;
  failed: number;
  status: "processing" | "completed" | "failed";
  currentMailbox?: string;
  errorCsvUrl?: string;
}

interface JobResponse {
  success: boolean;
  job?: {
    id: string;
    total: number;
    processed: number;
    successful: number;
    failed: number;
    status: "processing" | "completed" | "failed";
    currentMailbox?: string;
    errorCsvUrl?: string;
    createdAt: string;
    completedAt?: string;
  };
  error?: string;
}

export function BulkMailboxUploadModal({
  isOpen,
  onClose,
  onSuccess,
}: BulkMailboxUploadModalProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "progress" | "history">("upload");
  const [step, setStep] = useState<1 | 2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<ParsedMailboxRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [invalidRows, setInvalidRows] = useState<ParsedMailboxRow[]>([]);
  const [jobId, setJobId] = useState<string | undefined>();
  const [progress, setProgress] = useState<ProgressData>({
    processed: 0,
    total: 0,
    successful: 0,
    failed: 0,
    status: "processing",
  });
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const { addJob, jobs, isLoaded, refreshJobs, updateJob } = useBulkJobTracker();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing":
        return "bg-blue-500";
      case "completed":
        return "bg-green-500";
      case "failed":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "processing":
        return "Processing";
      case "completed":
        return "Completed";
      case "failed":
        return "Failed";
      default:
        return "Unknown";
    }
  };

  // Fetch progress function
  const fetchProgress = useCallback(async (targetJobId?: string) => {
    const currentJobId = targetJobId || jobId;
    if (!currentJobId) {
      return;
    }
    
    setRefreshing(true);
    try {
      const response = await fetch(`/api/mailboxes/bulk/${currentJobId}`);
      const data: JobResponse = await response.json();

      if (data.success && data.job) {
        const progressData = {
          processed: data.job.processed,
          total: data.job.total,
          successful: data.job.successful,
          failed: data.job.failed,
          status: data.job.status,
          currentMailbox: data.job.currentMailbox,
          errorCsvUrl: data.job.errorCsvUrl,
        };
        
        setProgress(progressData);
        setLastUpdated(new Date().toLocaleTimeString());
        
        // Update job tracker
        updateJob(currentJobId, {
          status: data.job.status,
          total: data.job.total,
          processed: data.job.processed,
          successful: data.job.successful,
          failed: data.job.failed,
        });

        // Call onSuccess callback when upload completes
        if (data.job.status === "completed" && onSuccess) {
          onSuccess();
        }

        // Invalidate mailbox queries to refresh the mailbox list
        if (data.job.status === "completed") {
          queryClient.invalidateQueries({
            queryKey: ["mailboxes"],
            exact: false,
          });
        }
      }
    } catch (error) {
      log.error("Error fetching progress:", {
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setRefreshing(false);
    }
  }, [jobId, updateJob]);

  // Auto-refresh progress when on progress tab
  useEffect(() => {
    if (activeTab === "progress" && jobId && progress.status === "processing") {
      const interval = setInterval(() => {
        fetchProgress();
      }, 10000); // Refresh every 10 seconds

      return () => clearInterval(interval);
    }
  }, [activeTab, jobId, progress.status, fetchProgress]);

  const handleDownloadErrorCsv = async () => {
    if (!jobId) {
      return;
    }

    try {
      const response = await fetch(`/api/mailboxes/bulk/${jobId}/errors`);

      if (!response.ok) {
        throw new Error("Failed to download error CSV");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bulk-mailbox-errors-${jobId}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      log.error("Error downloading error CSV:", {
        error: error instanceof Error ? error.message : String(error),
      });
      toast.error("Failed to download error CSV");
    }
  };

  const handleFileUpload = (uploadedFile: File) => {
    setProcessingFile(true);
    setFile(uploadedFile);
    setError(null);
    setInvalidRows([]);

    Papa.parse(uploadedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as MailboxCsvRow[];
        const csvHeaders = results.meta.fields || [];

        if (parsedData.length === 0) {
          setError("The CSV file is empty.");
          setProcessingFile(false);
          return;
        }

        // Validate required headers
        const requiredHeaders = [
          "IMAP Username",
          "IMAP Password",
          "IMAP Host",
          "IMAP Port",
          "SMTP Username",
          "SMTP Password",
          "SMTP Host",
          "SMTP Port",
          "Warmup Enabled",
        ];

        const missingHeaders = requiredHeaders.filter(
          (header) => !csvHeaders.includes(header)
        );

        if (missingHeaders.length > 0) {
          setError(
            `Missing required columns: ${missingHeaders.join(", ")}`
          );
          setProcessingFile(false);
          return;
        }

        // Validate and parse each row
        const validRows: ParsedMailboxRow[] = [];
        const invalidRows: ParsedMailboxRow[] = [];

        parsedData.forEach((row, index) => {
          try {
            const validatedRow = mailboxCsvSchema.parse(row);
            validRows.push({
              id: `row-${index}`,
              "IMAP Username": validatedRow["IMAP Username"],
              "IMAP Password": validatedRow["IMAP Password"],
              "IMAP Host": validatedRow["IMAP Host"],
              "IMAP Port": validatedRow["IMAP Port"],
              "SMTP Username": validatedRow["SMTP Username"],
              "SMTP Password": validatedRow["SMTP Password"],
              "SMTP Host": validatedRow["SMTP Host"],
              "SMTP Port": validatedRow["SMTP Port"],
              warmup: validatedRow["Warmup Enabled"],
            });
          } catch (_validationError) {
            invalidRows.push({
              id: `row-${index}`,
              "IMAP Username": row["IMAP Username"],
              "IMAP Password": row["IMAP Password"],
              "IMAP Host": row["IMAP Host"],
              "IMAP Port": row["IMAP Port"],
              "SMTP Username": row["SMTP Username"],
              "SMTP Password": row["SMTP Password"],
              "SMTP Host": row["SMTP Host"],
              "SMTP Port": row["SMTP Port"],
              warmup: row["Warmup Enabled"].toLowerCase() === "true",
            });
          }
        });

        setData(validRows);
        setInvalidRows(invalidRows);
        setProcessingFile(false);
      },
      error: (error) => {
        log.error("Error parsing CSV:", {
          error: error instanceof Error ? error.message : String(error),
        });
        setError("Failed to parse CSV file. Please check the file format.");
        setProcessingFile(false);
      },
    });
  };

  const handleNext = () => {
    if (data.length > 0 && !error) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setData([]);
    setInvalidRows([]);
    setError(null);
  };

  const handleUpload = async () => {
    if (data.length === 0) {
      return;
    }

    try {
      setUploading(true);

      // Transform data to backend format
      const transformedData = data.map((row) => ({
        imap_username: row["IMAP Username"],
        imap_password: row["IMAP Password"],
        imap_hostname: row["IMAP Host"],
        imap_port: row["IMAP Port"],
        smtp_username: row["SMTP Username"],
        smtp_password: row["SMTP Password"],
        smtp_hostname: row["SMTP Host"],
        smtp_port: row["SMTP Port"],
        warmup: row.warmup,
      }));

      // Call bulk mailbox API
      const response = await fetch("/api/mailboxes/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mailboxes: transformedData,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to start bulk upload");
      }

      setJobId(result.jobId);
      
      // Register the job in the tracker
      addJob({
        id: result.jobId,
        status: "processing",
        startedAt: new Date().toISOString(),
        total: data.length,
        processed: 0,
        successful: 0,
        failed: 0,
      });
      
      // Clear the upload state
      setFile(null);
      setData([]);
      setInvalidRows([]);
      setError(null);
      setStep(1);
      
      // Switch to progress tab and fetch initial progress
      setActiveTab("progress");
      fetchProgress(result.jobId);

      toast.success("Bulk mailbox upload started successfully");
    } catch (error) {
      log.error("Error uploading mailboxes:", {
        error: error instanceof Error ? error.message : String(error),
      });
      toast.error("Failed to start bulk mailbox upload. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const renderFileUploadStep = () => (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 mb-4">
        <h3 className="text-lg font-medium">Bulk Upload Mailboxes</h3>
        <p className="text-sm text-muted-foreground">Step 1/2 - Upload your CSV file</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!file ? (
          <>
            <div className="mb-4 flex items-center justify-center">
              <Link href="/mailboxes.csv" target="_blank">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-sm"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download sample CSV
                </Button>
              </Link>
            </div>
            <Dropzone
              onFileSelect={handleFileUpload}
              accept=".csv"
              title="Drag & Drop your CSV file here"
              className="mb-2 mt-4"
            />
            <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
              <h3 className="mb-4 flex items-center font-medium">
                <HelpCircle className="mr-2 h-4 w-4 text-emerald-500" />
                CSV Format Requirements
              </h3>

              <div className="space-y-3 text-sm text-zinc-300">
                <div>
                  <strong>Required columns:</strong>
                  <ul className="mt-1 list-disc pl-5">
                    <li>imap_username - Your IMAP username/email</li>
                    <li>imap_password - Your IMAP password</li>
                    <li>imap_hostname - IMAP server hostname (e.g., imap.gmail.com)</li>
                    <li>imap_port - IMAP server port (e.g., 993)</li>
                    <li>smtp_username - Your SMTP username/email</li>
                    <li>smtp_password - Your SMTP password</li>
                    <li>smtp_hostname - SMTP server hostname (e.g., smtp.gmail.com)</li>
                    <li>smtp_port - SMTP server port (e.g., 587)</li>
                    <li>warmup - true/false flag for enabling warmup</li>
                  </ul>
                </div>
                <div>
                  <strong>Notes:</strong>
                  <ul className="mt-1 list-disc pl-5">
                    <li>All fields are required</li>
                    <li>Warmup should be "true" or "false" (case insensitive)</li>
                    <li>Each row represents one mailbox</li>
                    <li>Duplicate emails will be skipped</li>
                  </ul>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="mb-3 mt-6">
            {processingFile ? (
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
                    onClick={handleRemoveFile}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-3 text-sm text-zinc-400">
                  {data.length} valid mailboxes found
                  {invalidRows.length > 0 && (
                    <span className="text-red-400 ml-2">
                      ({invalidRows.length} invalid rows)
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mb-6 space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {invalidRows.length > 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div>
                  <p className="font-medium">
                    Found {invalidRows.length} invalid row(s) that will be skipped
                  </p>
                  <p className="text-sm mt-1">
                    Invalid rows will not be processed. Only valid mailboxes will be uploaded.
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="flex gap-2 pt-4 flex-shrink-0">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleNext}
            disabled={!file || processingFile || !!error || data.length === 0}
            className="flex-1"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );

  const renderConfirmStep = () => {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-shrink-0 mb-4">
          <h3 className="text-lg font-medium">Confirm Bulk Upload</h3>
          <p className="text-sm text-muted-foreground">Step 2/2 - Review and upload</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-6">
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-zinc-300">Valid mailboxes:</span>
                  <span className="font-medium text-green-400">{data.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-300">Invalid rows:</span>
                  <span className="font-medium text-red-400">{invalidRows.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-300">Mailboxes to process:</span>
                  <span className="font-medium text-blue-400">{data.length}</span>
                </div>
              </div>
            </div>

            <Alert className="mt-4">
              <HelpCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">What happens next:</p>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    <li>Each mailbox will be tested for SMTP and IMAP connectivity</li>
                    <li>Mailboxes with warmup=true will be automatically added to warmup</li>
                    <li>You'll see progress in a modal while processing</li>
                    <li>Failed mailboxes will be available for download as CSV</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          </div>

          <div className="flex gap-2 pt-4 flex-shrink-0">
            <Button variant="outline" onClick={handleBack} className="flex-1">
              Back
            </Button>
            <Button onClick={handleUpload} disabled={uploading} className="flex-1">
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting Upload...
                </>
              ) : (
                "Start Bulk Upload"
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const renderProgressTab = () => {
    const progressPercentage = progress.total > 0 ? (progress.processed / progress.total) * 100 : 0;

    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <h3 className="text-lg font-medium">Upload Progress</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchProgress()}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6">
          {/* Status Header */}
          <div className="flex items-center gap-2">
            {progress.status === "processing" && (
              <Clock className="h-5 w-5 text-blue-500 animate-pulse" />
            )}
            {progress.status === "completed" && (
              <CheckCircle className="h-5 w-5 text-green-500" />
            )}
            {progress.status === "failed" && (
              <AlertCircle className="h-5 w-5 text-red-500" />
            )}
            <Badge className={`${getStatusColor(progress.status)} text-white`}>
              {getStatusText(progress.status)}
            </Badge>
            {lastUpdated && (
              <span className="text-sm text-zinc-400">
                Last updated: {lastUpdated}
              </span>
            )}
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="w-full" />
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {progress.processed}
              </div>
              <div className="text-xs text-zinc-400">Processed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {progress.successful}
              </div>
              <div className="text-xs text-zinc-400">Successful</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400">
                {progress.failed}
              </div>
              <div className="text-xs text-zinc-400">Failed</div>
            </div>
          </div>

          {/* Current Status */}
          {progress.currentMailbox && progress.status === "processing" && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
              <div className="text-sm">
                <span className="text-zinc-400">Currently processing:</span>
                <div className="font-medium text-zinc-200 truncate">
                  {progress.currentMailbox}
                </div>
              </div>
            </div>
          )}

          {/* Completion Message */}
          {progress.status === "completed" && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">Upload completed!</p>
                  <p className="text-sm">
                    {progress.successful} mailboxes were successfully added.
                    {progress.failed > 0 && (
                      <span className="text-red-400 ml-1">
                        {progress.failed} failed.
                      </span>
                    )}
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Error Message */}
          {progress.status === "failed" && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">Upload failed!</p>
                  <p className="text-sm">
                    There was an error processing your mailbox CSV file.
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Error CSV Download */}
          {progress.failed > 0 && progress.status === "completed" && progress.errorCsvUrl && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-zinc-200">Download Error Report</p>
                  <p className="text-sm text-zinc-400">
                    CSV file containing failed mailboxes with error details
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadErrorCsv}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderJobHistory = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h3 className="text-lg font-medium">Bulk Upload History</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={refreshJobs}
          disabled={!isLoaded}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${!isLoaded ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex-1 overflow-hidden">
        {!isLoaded ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-zinc-400 mx-auto mb-2" />
              <span className="text-zinc-400">Loading history...</span>
            </div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-zinc-400">
              <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No bulk uploads found</p>
              <p className="text-sm">Your bulk upload history will appear here</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 h-full overflow-y-auto">
            {jobs.map((job) => (
              <div key={job.id} className="border border-zinc-800 rounded-lg p-4 bg-zinc-900/50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Badge className={`${getStatusColor(job.status)} text-white`}>
                      {getStatusText(job.status)}
                    </Badge>
                    <span className="text-sm text-zinc-400">
                      {formatDate(job.startedAt)}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {job.status === "processing" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setJobId(job.id);
                          setActiveTab("progress");
                          fetchProgress(job.id);
                        }}
                      >
                        View Progress
                      </Button>
                    )}
                    {job.status === "completed" && job.failed > 0 && job.errorCsvUrl && (
                      <Link href={job.errorCsvUrl} target="_blank">
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Errors
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total:</span>
                    <span className="font-medium">{job.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Processed:</span>
                    <span className="font-medium">{job.processed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Successful:</span>
                    <span className="font-medium text-green-400">{job.successful}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Failed:</span>
                    <span className="font-medium text-red-400">{job.failed}</span>
                  </div>
                </div>

                {job.status === "processing" && job.currentMailbox && (
                  <div className="text-sm text-zinc-400">
                    Currently processing: <span className="font-medium">{job.currentMailbox}</span>
                  </div>
                )}

                {job.completedAt && (
                  <div className="text-sm text-zinc-400">
                    Completed: {formatDate(job.completedAt)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Bulk Mailbox Management</DialogTitle>
            <DialogDescription>
              Upload CSV files to bulk add mailboxes or view your upload history
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "upload" | "progress" | "history")}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="progress" disabled={!jobId}>Progress</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="mt-6">
              <div className="h-[60vh] overflow-y-auto">
                {step === 1 ? renderFileUploadStep() : renderConfirmStep()}
              </div>
            </TabsContent>

            <TabsContent value="progress" className="mt-6">
              <div className="h-[60vh] overflow-y-auto">
                {renderProgressTab()}
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <div className="h-[60vh] overflow-y-auto">
                {renderJobHistory()}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}