"use client";

import { getListByName } from "@/client/api/callers/list";
import { useCreateList } from "@/client/api/mutations/list";
import { useImportDomains } from "@/client/api/mutations/list/import";
import { listApi } from "@/client/api/query-keys/list";
import { Dropzone } from "@/client/components/common/Dropzone";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import log from "@/client/utils/log";
import { CsvHeader, CsvRow } from "@/common/models/api/lists";
import { getDomainFromUrl } from "@/common/utils/string";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle, Loader2, X, Download } from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import isURL from "validator/lib/isURL";
import { z } from "zod";
import { DomainListDialog } from "./DomainListDialog";
import { normalizeDomainCsvData } from "@/client/utils/domainImport";

interface DomainUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDomainListCreated: (listId: string) => void | Promise<void>;
}

const listNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9_\- ]*$/,
    "Only alphabets, numbers, underscore, hyphen and spaces are allowed",
  )
  .max(50, "List Name must be 50 characters or less");

const getInvalidDomainsMessage = (numberOfInvalidDomains: number) => {
  return numberOfInvalidDomains === 1
    ? "There is 1 invalid domain in your file. You can either upload the file again with only valid domains or skip the invalid ones by clicking 'Next'."
    : `There are ${numberOfInvalidDomains} invalid domains in your file. You can either upload the file again with only valid domains or skip the invalid ones by clicking 'Next'.`;
};

export function DomainUploadModal({
  isOpen,
  onClose,
  onDomainListCreated,
}: DomainUploadModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<CsvHeader[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [listName, setListName] = useState("");
  const [listNameError, setListNameError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [invalidDomains, setInvalidDomains] = useState<CsvRow[]>([]);
  const [duplicateDomains, setDuplicateDomains] = useState<string[]>([]);

  const numberOfInvalidDomains = useMemo(
    () => invalidDomains.length,
    [invalidDomains.length],
  );
  const numberOfDuplicateDomains = useMemo(
    () => duplicateDomains.length,
    [duplicateDomains.length],
  );

  const queryClient = useQueryClient();
  const { mutateAsync: createList } = useCreateList();
  const { mutateAsync: uploadDomainsCSV } = useImportDomains();

  const checkIfListNameIsAvailable = async (name: string) => {
    if (!name) {
      return false;
    }

    try {
      // Check if list name already exists
      const existingList = await getListByName(name);
      if (!existingList) {
        return true;
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        setListNameError(err.errors[0].message);
      }
    }
  };

  const handleFileUpload = (file: File) => {
    setProcessingFile(true);
    setFile(file);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = normalizeDomainCsvData(results) as CsvRow[];

        if (parsedData.length === 0) {
          setError("The CSV file is empty.");
          setProcessingFile(false);
          return;
        }

        const csvHeaders = results.meta.fields || [];
        const firstRow = parsedData[0];
        if (!firstRow.domain) {
          setError(
            "CSV must include a column containing domains. Please include a column named 'domain'.",
          );
          setProcessingFile(false);
          return;
        }

        // Map headers to domain or company_name based on name
        const mappedHeaders = csvHeaders.map((header) => {
          let fieldName = "skip";
          if (
            header === "domain" ||
            header === "company_name" ||
            header === "company_linkedin_url"
          ) {
            fieldName = header;
          }

          return {
            headerName: header,
            fieldName,
          };
        });

        // Find all domains and validate them
        const invalidDomains = parsedData.filter((row) => {
          const domain = getDomainFromUrl(row.domain as string);

          if (!domain) {
            return true;
          }

          return !isURL(domain, {
            require_protocol: false,
            protocols: ["http", "https"],
          });
        });

        if (invalidDomains.length > 0) {
          setInvalidDomains(invalidDomains);
          setProcessingFile(false);
        }

        // Remove duplicates
        const domainsMap: Record<string, string[]> = {};
        const duplicateDomainsList: string[] = [];
        const uniqueData = parsedData.filter((row) => {
          if (typeof row.domain !== "string") {
            return false;
          }

          const domain = getDomainFromUrl(row.domain);

          // If the domain is null, return false
          if (!domain) {
            return false;
          }

          const isDomainValid = isURL(domain, {
            require_protocol: false,
            protocols: ["http", "https"],
          });

          if (domainsMap[domain]) {
            const isFirstOccurrence = domainsMap[domain].length === 1;

            domainsMap[domain].push(row.domain as string);

            const duplicateDomains = isFirstOccurrence
              ? domainsMap[domain]
              : [row.domain as string];

            duplicateDomainsList.push(...duplicateDomains);

            return false;
          }

          if (!isDomainValid) {
            return false;
          }

          domainsMap[domain] = [row.domain as string];
          return true;
        });
        setDuplicateDomains(duplicateDomainsList);

        // Transform data
        const transformedData = uniqueData.map((row) => {
          return {
            domain: getDomainFromUrl(row.domain as string),
            company_name: row.company_name,
            company_linkedin_url: row.company_linkedin_url,
          };
        });

        setData(transformedData);
        setHeaders(mappedHeaders);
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
    setHeaders([]);
    setError(null);
    setInvalidDomains([]);
    setDuplicateDomains([]);
  };

  const handleListNameChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setListName(e.target.value);

    // Validate list name
    const result = listNameSchema.safeParse(e.target.value);
    if (!result.success) {
      setListNameError(result.error.issues[0].message);
    } else {
      setListNameError(null);
    }
  };

  const handleCreateList = async () => {
    if (!listName.trim() || listNameError || !file || data.length === 0) {
      return;
    }

    try {
      setCreating(true);

      // Check if list name is available
      const isAvailable = await checkIfListNameIsAvailable(listName.trim());
      if (!isAvailable) {
        toast.error("A list with this name already exists");
        setCreating(false);
        return;
      }

      // Create the list
      const list = await createList({
        name: listName.trim(),
        type: "DOMAIN",
      });

      // Upload domains to the list
      await uploadDomainsCSV({
        data,
        headers,
        listId: list.id,
      });

      // Invalidate lists query to refresh the dropdown
      await queryClient.invalidateQueries({
        queryKey: listApi.all("", "DOMAIN").queryKey,
      });

      toast.success("Domain list created successfully");

      // Close modal and notify parent
      await onDomainListCreated(list.id);
      onClose();
    } catch (error) {
      log.error("Error creating domain list:", {
        error: error instanceof Error ? error.message : String(error),
      });
      toast.error(
        "An error occurred while creating the domain list. Please try again.",
      );
    } finally {
      setCreating(false);
    }
  };

  const renderFileUploadStep = () => (
    <>
      <DialogHeader>
        <DialogTitle>Upload Domain List</DialogTitle>
        <DialogDescription>Step 1/2</DialogDescription>
      </DialogHeader>

      {!file ? (
        <>
          <Dropzone
            onFileSelect={handleFileUpload}
            accept=".csv"
            title="Drag & Drop your CSV file here"
            className="mb-2 mt-4"
          />
          <div className="mb-2 text-center text-sm text-zinc-400">
            <p>
              Only the <span className="font-medium text-zinc-300">domain</span>{" "}
              column is required.
            </p>
            <p>
              <span className="font-medium text-zinc-300">company_name</span>{" "}
              and{" "}
              <span className="font-medium text-zinc-300">
                company_linkedin_url
              </span>{" "}
              are optional.
            </p>
          </div>
          <div className="mb-4 flex items-center justify-center">
            <Link href="/domains.csv" target="_blank">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-zinc-400 hover:text-zinc-300">
                <Download className="mr-1.5 h-3 w-3" />
                Download sample CSV
              </Button>
            </Link>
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
                  onClick={handleRemoveFile}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 text-sm text-zinc-400">
                {data.length} valid {data.length === 1 ? "domain" : "domains"}{" "}
                found
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mb-6 space-y-4">
        {numberOfInvalidDomains > 0 && (
          <div className="flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4 pt-3">
            <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-red-500" />
            <div className="w-full">
              <p className="mt-1 text-sm text-zinc-300">
                {data.length > 0
                  ? getInvalidDomainsMessage(numberOfInvalidDomains)
                  : "All the domains in your file are invalid. Please try again with a different file."}
              </p>

              <DomainListDialog
                domains={invalidDomains.map((row) => row.domain as string)}
                buttonText="View invalid domains"
                title="Invalid Domains"
                description="These domains are invalid and will be automatically removed."
                type="invalid"
              />
            </div>
          </div>
        )}
        {numberOfDuplicateDomains > 0 && (
          <div className="flex items-start rounded-lg border border-gray-500/30 bg-gray-500/10 p-4 pt-3">
            <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-gray-500" />
            <div>
              <p className="mt-1 text-sm text-zinc-300">
                Your file contains {numberOfDuplicateDomains} duplicate domains.
                These will be automatically de-duplicated.
              </p>

              <DomainListDialog
                domains={duplicateDomains}
                buttonText="View duplicate domains"
                title="Duplicate Domains"
                description="These domains will be automatically de-duplicated."
                type="duplicate"
              />
            </div>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleNext}
          disabled={!file || processingFile || !!error || data.length === 0}>
          Next
        </Button>
      </DialogFooter>
    </>
  );

  const renderListNameStep = () => (
    <>
      <DialogHeader>
        <DialogTitle>Create Domain List</DialogTitle>
        <DialogDescription>Step 2/2</DialogDescription>
      </DialogHeader>

      <div className="my-6">
        <Label htmlFor="list-name">List Name</Label>
        <Input
          id="list-name"
          value={listName}
          onChange={handleListNameChange}
          placeholder="Enter list name"
          className="mt-2"
          autoFocus
        />
        {listNameError && (
          <p className="text-destructive mt-1 text-sm">{listNameError}</p>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={handleBack}>
          Back
        </Button>
        <Button
          onClick={handleCreateList}
          disabled={!listName.trim() || !!listNameError || creating}>
          {creating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating List...
            </>
          ) : (
            "Create List"
          )}
        </Button>
      </DialogFooter>
    </>
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {step === 1 ? renderFileUploadStep() : renderListNameStep()}
      </DialogContent>
    </Dialog>
  );
}
