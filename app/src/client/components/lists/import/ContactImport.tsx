"use client";

import { getListByName } from "@/client/api/callers/list";
import { useCreateList } from "@/client/api/mutations/list";
import { useImportContacts } from "@/client/api/mutations/list/import";
import { SelectOption } from "@/client/components/forms/components/Select";
import { ListFormSchema } from "@/client/components/forms/list/ListCreationForm";
import { EntityImportContainer } from "@/client/components/lists/import/EntityImportContainer";
import log from "@/client/utils/log";
import { CsvRow, CsvHeader } from "@/common/models/api/lists";
import { useFormik } from "formik";
import { AlertCircle } from "lucide-react";
import { useEffect } from "react";
import { useDebouncedCallback } from "use-debounce";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";

const contactsDefaultColumns: SelectOption<string>[] = [
  {
    label: "Email",
    value: "email",
  },
  {
    label: "Name",
    value: "name",
  },
  {
    label: "First Name",
    value: "first_name",
  },
  {
    label: "Last Name",
    value: "last_name",
  },
  {
    label: "Company Name",
    value: "company_name",
  },
  {
    label: "LinkedIn",
    value: "linkedin_url",
  },
  {
    label: "Phone",
    value: "phone_number",
  },
  {
    label: "Website",
    value: "website_url",
  },
  {
    label: "Job Title",
    value: "job_title",
  },
  {
    label: "Country",
    value: "country",
  },
];

export interface ValidationError {
  type:
    | "empty"
    | "missing_column"
    | "duplicate_column"
    | "invalid_domains"
    | "duplicate_domains"
    | "custom";
  message: string;
  missingColumn?: string;
}

const listNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9_\- ]*$/,
    "Only alphabets, numbers, underscore, hyphen and spaces are allowed",
  )
  .max(50, "List Name must be 50 characters or less");

export function ContactImport() {
  const { data: subscription } = useQuery(subscriptionApi.current);
  const { mutateAsync: createList } = useCreateList();
  const { mutateAsync: uploadContactsCSV } = useImportContacts();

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
      type: "CONTACT",
    });

    try {
      await uploadContactsCSV({
        data,
        headers,
        listId: list.id,
      });

      return `/lists/${list.id}?type=CONTACT&name=${list.name}`;
    } catch (error) {
      log.error("Error importing contacts", { list, error });
      throw new Error(
        "An error has occurred while importing the list. Please try again",
      );
    }
  }

  async function onValidateData(
    data: CsvRow[],
    columns: CsvHeader[],
  ): Promise<ValidationError | null> {
    if (data.length === 0) {
      return {
        type: "empty",
        message: "The CSV file is empty.",
      };
    }

    const hasEmailColumn = columns.find((c) => c.fieldName === "email");
    const hasLinkedInColumn = columns.find(
      (c) => c.fieldName === "linkedin_url",
    );
    const hasFirstNameColumn = columns.find(
      (c) => c.fieldName === "first_name",
    );
    const hasLastNameColumn = columns.find((c) => c.fieldName === "last_name");
    const hasCompanyNameColumn = columns.find(
      (c) => c.fieldName === "company_name",
    );

    const isFreeTier =
      !subscription || subscription.pricing_plan.monthly_price === 0;

    if (isFreeTier) {
      if (
        !hasCompanyNameColumn ||
        !hasLastNameColumn ||
        !hasFirstNameColumn ||
        !hasEmailColumn
      ) {
        return {
          type: "missing_column",
          message:
            "Please ensure the columns company_name, first_name, last_name, and email are selected.",
          missingColumn: [
            !hasCompanyNameColumn ? "company_name" : null,
            !hasFirstNameColumn ? "first_name" : null,
            !hasLastNameColumn ? "last_name" : null,
            !hasEmailColumn ? "email" : null,
          ]
            .filter(Boolean)
            .join(", "),
        };
      }
    }

    if (!hasEmailColumn && !hasLinkedInColumn) {
      return {
        type: "missing_column",
        message:
          "Please select at least one of the following columns: Email or LinkedIn",
        missingColumn: "Email or LinkedIn",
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

    return null;
  }

  return (
    <EntityImportContainer
      type="contact"
      title="Import Contacts"
      exampleCsvFileUrl="/leads.csv"
      formik={formik}
      listCreationFormNamePlaceholder="Leads from Conference ABC"
      defaultColumns={contactsDefaultColumns}
      onImport={onImport}
      onValidateData={onValidateData}
      allowCustomFields={true}
      renderError={(error) => {
        if (!error) {
          return null;
        }

        if (error.type === "missing_column" && error.missingColumn) {
          return <EmailError missingColumn={error.missingColumn} />;
        }

        return (
          <div className="mb-6 flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4">
            <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
            <div>
              <p className="mt-1 text-sm text-zinc-300">{error.message}</p>
            </div>
          </div>
        );
      }}
    />
  );
}

const EmailError = ({ missingColumn }: { missingColumn: string }) => {
  const numberOfMissingColumns = missingColumn.split(",").length;

  return (
    <div className="mb-6 flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4">
      <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
      <div>
        <p className="font-medium text-white">
          {missingColumn} column(s) required
        </p>
        <p className="mt-1 text-sm text-zinc-300">
          Your CSV file doesn't contain {missingColumn} column(s) or it hasn't
          been mapped. The {missingColumn} field(s){" "}
          {numberOfMissingColumns > 1 ? "are" : "is"} required for contact
          imports.
        </p>
        <p className="mt-2 text-sm text-zinc-300">Please either:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-zinc-300">
          <li>Map one of your columns to the Email field</li>
          <li>
            Upload a different CSV file that includes {missingColumn} addresses
          </li>
        </ul>
      </div>
    </div>
  );
};
