"use client";

import { getListByName } from "@/client/api/callers/list";
import { useCreateList } from "@/client/api/mutations/list";
import { useImportContacts } from "@/client/api/mutations/list/import";
import { listApi } from "@/client/api/query-keys/list";
import { Dropzone } from "@/client/components/common/Dropzone";
import { Button } from "@/client/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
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
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle,
  Download,
  HelpCircle,
  Loader2,
  X,
} from "lucide-react";
import Link from "next/link";
import Papa from "papaparse";
import { MouseEvent, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { z } from "zod";
import { ContactListDialog } from "./ContactListDialog";
import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { isValidLinkedInProfileUrl } from "@/common/utils/string";
interface ContactsUploadModalProps {
  isOpen: boolean;
  type?: string;
  onClose: () => void;
  onListCreated: (listId: string) => void | Promise<void>;
}

const listNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9_\- ]*$/,
    "Only alphabets, numbers, underscore, hyphen and spaces are allowed",
  )
  .max(50, "List Name must be 50 characters or less");

export function ContactsUploadModal({
  isOpen,
  onClose,
  onListCreated,
  type,
}: ContactsUploadModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<CsvRow[]>([]);
  const [headers, setHeaders] = useState<CsvHeader[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [listName, setListName] = useState("");
  const [listNameError, setListNameError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [missingColumns, setMissingColumns] = useState<string[]>([]);
  const [duplicateContacts, setDuplicateContacts] = useState<CsvRow[]>([]);
  const [missingLinkedInRows, setMissingLinkedInRows] = useState<CsvRow[]>([]);
  const [linkedinColumnName, setLinkedinColumnName] = useState<string | null>(
    null,
  );
  const { data: subscription } = useQuery(subscriptionApi.current);

  const numberOfDuplicateContacts = useMemo(
    () => duplicateContacts.length,
    [duplicateContacts.length],
  );

  const queryClient = useQueryClient();
  const { mutateAsync: createList } = useCreateList();
  const { mutateAsync: uploadContactsCSV } = useImportContacts();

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
    setMissingColumns([]);
    setDuplicateContacts([]);
    setMissingLinkedInRows([]);
    setLinkedinColumnName(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as CsvRow[];

        if (parsedData.length === 0) {
          setError("The CSV file is empty.");
          setProcessingFile(false);
          return;
        }

        const csvHeaders = results.meta.fields || [];

        // Map headers to appropriate contact fields
        const mappedHeaders = csvHeaders.map((header) => {
          let fieldName = "skip";
          const lowerHeader = header.trim().toLowerCase();
          const normalizedHeader = lowerHeader.replace(/[\s_-]+/g, "");

          if (
            normalizedHeader === "email" ||
            normalizedHeader === "emailaddress"
          ) {
            fieldName = "email";
          } else if (
            normalizedHeader === "firstname" ||
            normalizedHeader === "first"
          ) {
            fieldName = "first_name";
          } else if (
            normalizedHeader === "lastname" ||
            normalizedHeader === "last"
          ) {
            fieldName = "last_name";
          } else if (
            normalizedHeader === "name" ||
            normalizedHeader === "fullname"
          ) {
            fieldName = "name";
          } else if (
            normalizedHeader === "company" ||
            normalizedHeader === "companyname" ||
            normalizedHeader === "organization"
          ) {
            fieldName = "company_name";
          } else if (
            normalizedHeader === "linkedin" ||
            normalizedHeader === "linkedinurl" ||
            normalizedHeader === "linkedinprofile" ||
            normalizedHeader === "linkedinprofileurl" ||
            normalizedHeader === "profileurl"
          ) {
            fieldName = "linkedin_url";
          } else if (
            normalizedHeader === "jobtitle" ||
            normalizedHeader === "title" ||
            normalizedHeader === "position"
          ) {
            fieldName = "job_title";
          } else if (
            normalizedHeader === "phone" ||
            normalizedHeader === "phonenumber" ||
            normalizedHeader === "mobile"
          ) {
            fieldName = "phone_number";
          } else if (
            normalizedHeader === "website" ||
            normalizedHeader === "websiteurl"
          ) {
            fieldName = "website_url";
          } else if (normalizedHeader === "country") {
            fieldName = "country";
          }

          return {
            headerName: header,
            fieldName,
          };
        });

        // Validate required fields
        const hasEmailColumn = mappedHeaders.some(
          (h) => h.fieldName === "email",
        );
        const linkedInHeader = mappedHeaders.find(
          (h) => h.fieldName === "linkedin_url",
        );
        const hasLinkedInColumn = Boolean(linkedInHeader);
        const hasFirstNameColumn = mappedHeaders.find(
          (c) => c.fieldName === "first_name",
        );
        const hasLastNameColumn = mappedHeaders.find(
          (c) => c.fieldName === "last_name",
        );
        const hasCompanyNameColumn = mappedHeaders.find(
          (c) => c.fieldName === "company_name",
        );

        if (type === "linkedIn" && !linkedInHeader) {
          setError("The CSV file must include a LinkedIn column.");
          setMissingColumns(["linkedin_url"]);
          setProcessingFile(false);
          return;
        }

        const isFreeTier =
          !subscription || subscription.pricing_plan.monthly_price === 0;

        if (isFreeTier) {
          if (
            !hasCompanyNameColumn ||
            !hasLastNameColumn ||
            !hasFirstNameColumn ||
            !hasEmailColumn
          ) {
            const missingColumns: string[] = [
              !hasCompanyNameColumn ? "company_name" : null,
              !hasFirstNameColumn ? "first_name" : null,
              !hasLastNameColumn ? "last_name" : null,
              !hasEmailColumn ? "email" : null,
            ].filter((column): column is string => column !== null);

            setError(" ");
            setMissingColumns(missingColumns);
            setProcessingFile(false);
            return;
          }
        }

        if (!hasEmailColumn && !hasLinkedInColumn) {
          setError(
            "Your CSV file must contain either an email or LinkedIn column.",
          );
          setMissingColumns(["Email or LinkedIn"]);
          setProcessingFile(false);
          return;
        }

        if (linkedInHeader) {
          setLinkedinColumnName(linkedInHeader.headerName);
        }

        // Check for duplicate columns
        const fieldCounts: Record<string, number> = {};
        mappedHeaders.forEach((header) => {
          if (header.fieldName !== "skip") {
            fieldCounts[header.fieldName] =
              (fieldCounts[header.fieldName] || 0) + 1;
          }
        });

        const duplicateField = Object.entries(fieldCounts).find(
          ([_, count]) => count > 1,
        )?.[0];
        if (duplicateField) {
          setError(
            `You have selected the ${duplicateField} column multiple times. Please select it only once.`,
          );
          setProcessingFile(false);
          return;
        }

        // Find duplicate contacts based on email
        const emailIndex = mappedHeaders.findIndex(
          (h) => h.fieldName === "email",
        );
        const linkedinIndex = mappedHeaders.findIndex(
          (h) => h.fieldName === "linkedin_url",
        );

        // Create maps to track duplicates
        const emailMap: Record<string, CsvRow[]> = {};
        const linkedinMap: Record<string, CsvRow[]> = {};
        const duplicates: CsvRow[] = [];
        const uniqueData: CsvRow[] = [];

        parsedData.forEach((row) => {
          let isDuplicate = false;

          // Check email duplicates if email column exists
          if (emailIndex !== -1) {
            const email = row[csvHeaders[emailIndex]] as string;
            if (email && email.trim()) {
              const normalizedEmail = email.trim().toLowerCase();

              if (emailMap[normalizedEmail]) {
                emailMap[normalizedEmail].push(row);
                duplicates.push(row);
                isDuplicate = true;
              } else {
                emailMap[normalizedEmail] = [row];
              }
            }
          }

          // Check LinkedIn duplicates if LinkedIn column exists and not already a duplicate
          if (!isDuplicate && linkedinIndex !== -1) {
            const linkedin = row[csvHeaders[linkedinIndex]] as string;
            if (linkedin && linkedin.trim()) {
              const normalizedLinkedin = linkedin.trim().toLowerCase();

              if (linkedinMap[normalizedLinkedin]) {
                linkedinMap[normalizedLinkedin].push(row);
                duplicates.push(row);
                isDuplicate = true;
              } else {
                linkedinMap[normalizedLinkedin] = [row];
              }
            }
          }

          if (!isDuplicate) {
            uniqueData.push(row);
          }
        });

        setDuplicateContacts(duplicates);
        setData(uniqueData);
        setHeaders(mappedHeaders);

        if (type === "linkedIn" && linkedInHeader) {
          const missingRows = uniqueData.filter((row) => {
            const value = row[linkedInHeader.headerName];
            if (value === null || value === undefined) {
              return true;
            }
            const normalized = String(value).trim();
            if (normalized.length === 0) {
              return true;
            }
            // Check if it's a valid LinkedIn profile URL
            return !isValidLinkedInProfileUrl(normalized);
          });
          setMissingLinkedInRows(missingRows);
        } else {
          setMissingLinkedInRows([]);
        }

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
    const hasMissingLinkedIn =
      type === "linkedIn" && missingLinkedInRows.length > 0;

    if (data.length > 0 && !error && !hasMissingLinkedIn) {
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
    setMissingColumns([]);
    setDuplicateContacts([]);
    setMissingLinkedInRows([]);
    setLinkedinColumnName(null);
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

  const handleExcludeMissingLinkedInRows = (event?: MouseEvent) => {
    event?.preventDefault();
    event?.stopPropagation();
    if (!linkedinColumnName) {
      return;
    }

    const filteredData = data.filter((row) => {
      const value = row[linkedinColumnName];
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

    setData(filteredData);
    setMissingLinkedInRows([]);
    toast.success("Rows without valid LinkedIn URLs have been excluded.");
  };

  const totalContacts = data.length;
  const missingCount = missingLinkedInRows.length;
  const validCount = Math.max(totalContacts - missingCount, 0);
  const hasValidContacts = validCount > 0;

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
        type: type === "linkedIn" ? "LINKEDIN" : "CONTACT",
      });

      // Upload contacts to the list
      await uploadContactsCSV({
        data,
        headers,
        listId: list.id,
      });

      // Invalidate lists query to refresh the dropdown
      await queryClient.invalidateQueries({
        queryKey: listApi.all("", type === "linkedIn" ? "LINKEDIN" : "CONTACT")
          .queryKey,
      });

      toast.success("Contact list created successfully");

      // Close modal and notify parent
      await onListCreated(list.id);
      onClose();
    } catch (error) {
      log.error("Error creating contact list:", {
        error: error instanceof Error ? error.message : String(error),
      });
      toast.error(
        "An error occurred while creating the contact list. Please try again.",
      );
    } finally {
      setCreating(false);
    }
  };

  const renderFileUploadStep = () => (
    <>
      <DialogHeader>
        <DialogTitle>Upload Contact List</DialogTitle>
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
          <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
            <h3 className="mb-4 flex items-center font-medium">
              <HelpCircle className="mr-2 h-4 w-4 text-emerald-500" />
              CSV Import Tips
            </h3>

            <ul className="list-disc space-y-2 pl-5 text-sm text-zinc-300">
              <li>
                Required columns: first_name, last_name, email, linkedin_url,
                job_title & company_name.
              </li>
              <li>Optional columns: website_url, phone, country.</li>
            </ul>
          </div>
          <div className="mb-4 flex items-center justify-center">
            <Link href="/leads.csv" target="_blank">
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
                {data.length} {data.length === 1 ? "contact" : "contacts"} found
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mb-6 space-y-4">
        {error && (
          <div className="flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4 pt-3">
            <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-red-500" />
            <div className="w-full">
              <p className="mt-1 text-sm text-zinc-300">{error}</p>
              {missingColumns.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-zinc-300">Please either:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-zinc-300">
                    <li>
                      Add {missingColumns.join(", ")} column(s) to your CSV.
                    </li>
                    <li>
                      Upload a different CSV file that includes{" "}
                      {missingColumns.join(", ")}.
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
        {numberOfDuplicateContacts > 0 && (
          <div className="flex items-start rounded-lg border border-gray-500/30 bg-gray-500/10 p-4 pt-3">
            <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-gray-500" />
            <div className="w-full">
              <p className="mt-1 text-sm text-zinc-300">
                We found {numberOfDuplicateContacts} duplicate{" "}
                {numberOfDuplicateContacts === 1 ? "contact" : "contacts"}.{" "}
                These will be automatically de-duplicated.
              </p>

              <ContactListDialog
                contacts={duplicateContacts}
                buttonText="View duplicate contacts"
                title="Duplicate Contacts"
                description="These contacts will be automatically de-duplicated."
              />
            </div>
          </div>
        )}
        {type === "linkedIn" &&
          file &&
          !processingFile &&
          missingLinkedInRows.length > 0 && (
            <Alert className="rounded-2xl border border-amber-300/40 bg-amber-100/15 text-amber-50 shadow-lg shadow-black/10 backdrop-blur-sm">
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
                        {totalContacts === 1 ? "" : "s"}, but only {validCount}{" "}
                        have LinkedIn profiles. Other links are not valid
                        LinkedIn profile links. To continue, exclude the
                        remaining {missingCount} contact
                        {missingCount === 1 ? "" : "s"} without valid LinkedIn
                        URLs.
                      </>
                    ) : (
                      <>
                        All {totalContacts} contact
                        {totalContacts === 1 ? "" : "s"} in this file have
                        invalid or missing LinkedIn URLs. Please upload a list
                        that includes valid LinkedIn profile URLs to proceed.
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
                        onClick={(event) =>
                          handleExcludeMissingLinkedInRows(event)
                        }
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
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleNext}
          disabled={
            !file ||
            processingFile ||
            !!error ||
            data.length === 0 ||
            (type === "linkedIn" && missingLinkedInRows.length > 0)
          }>
          Next
        </Button>
      </DialogFooter>
    </>
  );

  const renderListNameStep = () => (
    <>
      <DialogHeader>
        <DialogTitle>Create Contact List</DialogTitle>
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
