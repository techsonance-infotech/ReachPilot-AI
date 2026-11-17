"use client";

import { getListByName } from "@/client/api/callers/list";
import { useCreateList } from "@/client/api/mutations/list";
import { useImportDomains } from "@/client/api/mutations/list/import";
import { SelectOption } from "@/client/components/forms/components/Select";
import { ListFormSchema } from "@/client/components/forms/list/ListCreationForm";
import { EntityImportContainer } from "@/client/components/lists/import/EntityImportContainer";
import log from "@/client/utils/log";
import { CsvRow, CsvHeader } from "@/common/models/api/lists";
import { useFormik } from "formik";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { ValidationError } from "./ContactImport";
import { z } from "zod";
import isURL from "validator/lib/isURL";
import { getDomainFromUrl } from "@/common/utils/string";
import { DomainListDialog } from "./DomainListDialog";

const domainDefaultColumns: SelectOption<string>[] = [
  {
    label: "Domain",
    value: "domain",
  },
  {
    label: "Company name",
    value: "company_name",
  },
  {
    label: "Company LinkedIn URL",
    value: "company_linkedin_url",
  },
];

const listNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9_\- ]*$/,
    "Only alphabets, numbers, underscore, hyphen and spaces are allowed",
  )
  .max(50, "List Name must be 50 characters or less");

const getInvalidDomainsMessage = (numberOfInvalidDomains: number) => {
  return numberOfInvalidDomains === 1
    ? "There is 1 invalid domain in your file. You can either upload the file again with only valid domains or skip the invalid ones by clicking 'Continue'."
    : `There are ${numberOfInvalidDomains} invalid domains in your file. You can either upload the file again with only valid domains or skip the invalid ones by clicking 'Continue'.`;
};

export function DomainImport() {
  const { mutateAsync: createList } = useCreateList();
  const { mutateAsync: uploadDomainsCSV } = useImportDomains();
  const [data, setData] = useState<CsvRow[]>([]);
  const [invalidDomains, setInvalidDomains] = useState<CsvRow[]>([]);
  const [duplicateDomains, setDuplicateDomains] = useState<string[]>([]);

  const formik = useFormik<ListFormSchema>({
    initialValues: {
      name: "",
      error: undefined,
    },
    validate: async (values) => {
      const errors: { name?: string; error?: string } = {};

      if (values.name) {
        try {
          await listNameSchema.parseAsync(values.name);
        } catch (err) {
          if (err instanceof z.ZodError) {
            errors.name = err.errors[0].message;
          }
        }
      }

      return errors;
    },
    onSubmit: () => {},
    validateOnChange: true,
    validateOnBlur: true,
  });

  const debounce = useDebouncedCallback(async (value: string) => {
    if (!value) {
      return;
    }

    const existingList = await getListByName(value);

    if (existingList) {
      formik.setFieldValue("error", "A list with this name already exists");
    }
  }, 500);

  useEffect(() => {
    formik.setFieldValue("error", undefined);
    debounce(formik.values.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounce, formik.values.name]);

  async function onImport(data: CsvRow[], headers: CsvHeader[]) {
    if (!formik.values.name) {
      return;
    }

    const list = await createList({
      name: formik.values.name,
      type: "DOMAIN",
    });

    try {
      await uploadDomainsCSV({
        data,
        headers,
        listId: list.id,
      });

      return `/lists/${list.id}?type=DOMAIN&name=${list.name}`;
    } catch (error) {
      log.error("Error importing domains", { list, error });
      throw new Error(
        "An error has occurred while importing the list. Please try again",
      );
    }
  }

  const processData = (data: CsvRow[], columns: CsvHeader[]) => {
    const domainColumnIndex = columns.findIndex(
      (col) => col.fieldName === "domain",
    );

    if (domainColumnIndex !== -1) {
      const domainColumn = columns[domainColumnIndex];
      const domainColumnName = domainColumn.headerName ?? "domain";
      const invalidDomains = data.filter((row) => {
        if (typeof row[domainColumnName] !== "string") {
          return true;
        }

        const domain = getDomainFromUrl(row[domainColumnName]);

        if (!domain) {
          return true;
        }

        return !isURL(domain, {
          require_protocol: false,
          protocols: ["http", "https"],
        });
      });

      /* Remove duplicates and set the duplicate domains */
      // A map to store the duplicate domains for each root domain
      const domainsMap: Record<string, string[]> = {};
      const duplicateDomainsList: string[] = [];
      const uniqueData = data.filter((row) => {
        if (typeof row[domainColumnName] !== "string") {
          return false;
        }

        const domain = getDomainFromUrl(row[domainColumnName]);

        // If the domain is null, return false
        if (!domain) {
          return false;
        }

        const isDomainValid = isURL(domain, {
          require_protocol: false,
          protocols: ["http", "https"],
        });

        if (!isDomainValid) {
          return false;
        }

        if (domainsMap[domain]) {
          // If this is the first time we found the duplicate domain for this root domain
          const isFirstOccurrence = domainsMap[domain].length === 1;

          // Add the domain to the list of duplicate domains
          domainsMap[domain].push(row[domainColumnName] as string);

          // If this is the first time we found the duplicate domain for this root domain, we add the all the duplicates
          // Otherwise, we only add the domain itself
          const duplicateDomains = isFirstOccurrence
            ? domainsMap[domain]
            : [row[domainColumnName] as string];

          duplicateDomainsList.push(...duplicateDomains);
          return false;
        }

        domainsMap[domain] = [row.domain as string];
        return true;
      });

      setDuplicateDomains(duplicateDomainsList);

      return {
        uniqueData,
        invalidDomains,
        duplicateDomains: duplicateDomainsList,
      };
    }

    return null;
  };

  async function onValidateData(
    data: CsvRow[],
    columns: CsvHeader[],
  ): Promise<ValidationError | null> {
    setDuplicateDomains([]);
    setInvalidDomains([]);
    setData([]);

    if (data.length === 0) {
      return {
        type: "empty",
        message: "The CSV file is empty.",
      };
    }

    const hasDomainColumn = columns.find((c) => c.fieldName === "domain");
    if (!hasDomainColumn) {
      return {
        type: "missing_column",
        message: "Please select the column that contains the domains",
        missingColumn: "Domain",
      };
    }

    const duplicateColumn = columns.find(
      (col, index) =>
        col.fieldName !== "skip" &&
        col.fieldName !== "custom" &&
        columns.findIndex((c) => c.fieldName === col.fieldName) !== index,
    );

    if (duplicateColumn !== undefined) {
      return {
        type: "duplicate_column",
        message: `You have selected one of the columns multiple times. Please select only one type of column: ${duplicateColumn.fieldName}`,
        missingColumn: duplicateColumn.fieldName,
      };
    }

    const domainColumnIndex = columns.findIndex(
      (col) => col.fieldName === "domain",
    );
    if (domainColumnIndex !== -1) {
      const domainColumn = columns[domainColumnIndex];
      const domainColumnName = domainColumn.headerName ?? "domain";
      const processedData = processData(data, columns);

      if (processedData) {
        const { uniqueData, invalidDomains, duplicateDomains } = processedData;

        setData(
          uniqueData.map((row) => ({
            ...row,
            [domainColumn.fieldName]: getDomainFromUrl(
              row[domainColumnName] as string,
            ),
          })),
        );

        if (invalidDomains.length > 0) {
          setInvalidDomains(invalidDomains);

          if (uniqueData.length === 0) {
            return {
              type: "custom",
              message:
                "All the domains in your file are invalid. Please try again with a different file.",
            };
          }

          return {
            type: "invalid_domains",
            message: getInvalidDomainsMessage(invalidDomains.length),
          };
        }

        if (duplicateDomains.length > 0) {
          return {
            type: "duplicate_domains",
            message: `Your file contains ${duplicateDomains.length} duplicate domains. These will be automatically de-duplicated.`,
          };
        }
      }
    }

    return null;
  }

  const dataProcessor = (data: CsvRow[], headers: CsvHeader[]) => {
    const processedData = processData(data, headers);

    if (processedData) {
      return processedData.uniqueData;
    }

    return data;
  };

  return (
    <EntityImportContainer
      type="domain"
      title="Import Domains"
      exampleCsvFileUrl="/domains.csv"
      formik={formik}
      listCreationFormNamePlaceholder="Sales Qualified Domains"
      defaultColumns={domainDefaultColumns}
      onImport={onImport}
      onValidateData={onValidateData}
      allowCustomFields={true}
      dataProcessor={dataProcessor}
      renderError={(error) => {
        if (error && error.type === "missing_column" && error.missingColumn) {
          return <DomainColumnError missingColumn={error.missingColumn} />;
        }

        return (
          <div className="mb-6 space-y-4">
            {invalidDomains.length > 0 && (
              <div className="flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4 pt-3">
                <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-red-500" />
                <div>
                  <p className="mt-1 text-sm text-zinc-300">
                    {data.length > 0
                      ? getInvalidDomainsMessage(invalidDomains.length)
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
            {duplicateDomains.length > 0 && (
              <div className="flex items-start rounded-lg border border-gray-500/30 bg-gray-500/10 p-4 pt-3">
                <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-gray-500" />
                <div>
                  <p className="mt-1 text-sm text-zinc-300">
                    Your file contains {duplicateDomains.length} duplicate
                    domains. These will be automatically de-duplicated.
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
        );
      }}
    />
  );
}

const DomainColumnError = ({ missingColumn }: { missingColumn: string }) => {
  return (
    <div className="mb-6 flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4">
      <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
      <div>
        <p className="font-medium text-white">
          {missingColumn} Column Required
        </p>
        <p className="mt-1 text-sm text-zinc-300">
          Your CSV file doesn't contain a {missingColumn} column or it hasn't
          been mapped. The {missingColumn} field is required for domain imports.
        </p>
        <p className="mt-2 text-sm text-zinc-300">Please either:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-zinc-300">
          <li>Map one of your columns to the Domain field</li>
          <li>Upload a different CSV file that includes domain data</li>
        </ul>
      </div>
    </div>
  );
};
