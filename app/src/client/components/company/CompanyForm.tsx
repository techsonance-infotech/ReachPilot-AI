"use client";

import { Field, Form, FormikProvider, useFormik } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { SparklesIcon } from "@heroicons/react/24/solid";
import {
  useCreateCompanyDetails,
  useGenerateCompanyDetails,
  useUpdateCompanyDetails,
} from "@/client/api/mutations/companyDetail";
import {
  CompanyDetailsUpdateBody,
  CreateCompanyDetailsBody,
} from "@/common/models/api/company/generate";
import { CompanyDetailRow } from "@reachpilot-ai/db";
import toast from "react-hot-toast";
import { useFormContext } from "@/context/FormContextType";
import { useUser } from "@/client/hooks/useUser";
import Loader from "../Loader";
import { urlRegex } from "@/common/utils/assert";
import { useRouter } from "next/navigation";

const companyDetailsFormvalues = z.object({
  company_name: z
    .string()
    .trim()
    .min(1, "Required")
    .max(50, "Up to 50 characters allowed"),
  company_website: z.string().trim().min(1, "Required").regex(urlRegex, {
    message:
      "Please enter a valid website URL or domain name (e.g., https://example.com or www.example.com)",
  }),
  company_overview: z.string().optional(),
  use_in_campaigns: z.boolean().optional(),
  company_description: z.string().optional(),
  offerings: z.string().optional(),
  competitive_advantage: z.string().optional(),
  competitors: z.string().optional(),
  buyers: z.string().optional(),
  users: z.string().optional(),
  industries: z.string().optional(),
  linkedin_url: z.union([z.string().url(), z.literal("")]).optional(),
  twitter_url: z.union([z.string().url(), z.literal("")]).optional(),
  error: z.string().optional(),
  company_address: z.string().trim().min(1, "Required"),
});

type CompanyDetailsFormValues = z.infer<typeof companyDetailsFormvalues>;

const initialValues: CompanyDetailsFormValues = {
  company_name: "",
  company_website: "",
  company_overview: "",
  use_in_campaigns: true,
  company_description: "",
  offerings: "",
  competitive_advantage: "",
  competitors: "",
  buyers: "",
  users: "",
  industries: "",
  linkedin_url: "",
  twitter_url: "",
  company_address: "",
};

type CompanyDetailSchema = z.infer<typeof companyDetailsFormvalues>;

type Props = {
  companyDetail?: CompanyDetailRow | null;
};

export default function CompanyForm({ companyDetail }: Props) {
  const router = useRouter();
  const user = useUser();

  const { mutateAsync: getCompanyDetailsLLMResponse, isPending } =
    useGenerateCompanyDetails();

  const { mutateAsync: createCompany, isPending: isCreateCompanyPending } =
    useCreateCompanyDetails();

  const { mutateAsync: updateCompany, isPending: isUpdateCompanyPending } =
    useUpdateCompanyDetails();

  const formik = useFormik<CompanyDetailSchema>({
    initialValues: initialValues,
    onSubmit: async (values) => {
      onSubmit(values);
    },
    validationSchema: toFormikValidationSchema(companyDetailsFormvalues),
  });
  const [isCompanySaved, setIsCompanySaved] = useState<boolean>(false);
  const [requireCompanyOverview, setRequireCompanyOverview] = useState(false);
  const { setIsDirty } = useFormContext();

  const isDirty = useCallback((values: typeof initialValues) => {
    return JSON.stringify(values) !== JSON.stringify(initialValues);
  }, []);

  useEffect(() => {
    if (
      !isCompanySaved &&
      Object.keys(formik.touched).length > 0 &&
      formik.dirty
    ) {
      if (companyDetail) {
        const hasChanges = Object.keys(formik.values).some((key) => {
          const formValue = formik.values[key as keyof typeof formik.values];
          const detailValue = companyDetail[key as keyof typeof companyDetail];

          const formattedDetailValue = Array.isArray(detailValue)
            ? detailValue.join(key === "competitors" ? "\r\n" : ",")
            : (detailValue ?? "");

          return formValue !== formattedDetailValue;
        });
        setIsDirty(hasChanges);
      } else {
        if (isDirty(formik.values)) {
          setIsDirty(true);
        }
      }
    } else {
      setIsDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.dirty, formik.touched, isCompanySaved, companyDetail]);

  useEffect(() => {
    if (!companyDetail) {
      return;
    }

    formik.setValues({
      company_name: companyDetail.company_name,
      company_website: companyDetail.company_website,
      company_overview: companyDetail.company_overview ?? "",
      use_in_campaigns: companyDetail.use_in_campaigns ?? false,
      company_description: companyDetail.company_description ?? "",
      offerings: companyDetail.offerings ?? "",
      competitive_advantage: companyDetail.competitive_advantage ?? "",
      competitors: companyDetail.competitors?.join("\r\n") ?? "",
      buyers: companyDetail.buyers?.join(",") ?? "",
      users: companyDetail.users?.join(",") ?? "",
      industries: companyDetail.industries?.join(",") ?? "",
      linkedin_url: companyDetail.linkedin_url ?? "",
      twitter_url: companyDetail.twitter_url ?? "",
      company_address: companyDetail.company_address ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyDetail]);

  const onSubmit = (data: CompanyDetailsFormValues) => {
    const companyDetailsData: CreateCompanyDetailsBody = {
      ...data,
      company_overview: data.company_overview,
      company_description: data.company_description as string,
      competitors: data.competitors?.includes("\r\n")
        ? data.competitors?.split("\r\n")
        : data.competitors?.split("\n"),
      buyers: data.buyers?.includes(",")
        ? data.buyers?.split(",")
        : data.buyers?.split(""),
      users: data.users?.includes(",")
        ? data.users?.split(",")
        : data.users?.split(" "),
      industries: data.industries?.includes(",")
        ? data.industries?.split(",")
        : data.industries?.split(" "),
    };

    if (companyDetail || isCompanySaved) {
      const updateCompanyDetailsData: CompanyDetailsUpdateBody = {
        ...companyDetailsData,
        id: companyDetail?.id,
      };

      try {
        return updateCompany(updateCompanyDetailsData, {
          onSuccess: () => {
            setIsCompanySaved(true);
            toast.success("Company details updated successfully");
            window.scrollTo({ top: 0, behavior: "smooth" });
            router.replace("/settings/company");
          },
        });
      } catch (error) {
        formik.setFieldError(
          "error",
          error instanceof Error
            ? error.message
            : "An error has occurred while updating company details",
        );
      }
    }

    try {
      createCompany(companyDetailsData, {
        onSuccess: () => {
          setIsCompanySaved(true);
          toast.success("Company created successfully");
          window.scrollTo({ top: 0, behavior: "smooth" });
          router.replace("/settings/company");
        },
      });
    } catch (error) {
      formik.setFieldError(
        "error",
        error instanceof Error
          ? error.message
          : "An error has occurred while creating company",
      );
    }
  };

  const generateCompanyDetails = async () => {
    try {
      const values = formik.values;
      const errors = await formik.validateForm({
        ...values,
        // Hack to circumvent the schema validation (company_address is required)
        company_address: "address",
      });
      const hasErrors = Object.values(errors).some(
        (error) => error !== undefined,
      );

      if (hasErrors) {
        const touched = Object.keys(errors).reduce(
          (acc, curr) => {
            acc[curr] = true;
            return acc;
          },
          {} as Record<string, boolean>,
        );
        formik.setTouched(touched);
        formik.setErrors(errors);
        return;
      }

      getCompanyDetailsLLMResponse(
        {
          company_name: values.company_name,
          company_website: values.company_website,
          company_overview: values.company_overview,
        },
        {
          onSuccess: (data) => {
            formik.setFieldValue("company_overview", data.company_overview);
            formik.setFieldValue(
              "company_description",
              data.company_description,
            );
            formik.setFieldValue("offerings", data.offerings);
            formik.setFieldValue(
              "competitive_advantage",
              data.competitive_advantage,
            );
            formik.setFieldValue("competitors", data.competitors?.join("\r\n"));
            formik.setFieldValue("buyers", data.buyers?.join(", "));
            formik.setFieldValue("users", data.users?.join(", "));
            formik.setFieldValue("industries", data.industries?.join(", "));
          },
          onError(error) {
            if (/crawl/.test(error.message)) {
              setRequireCompanyOverview(true);
              formik.setFieldTouched("company_overview", true, false);
              formik.setFieldError("company_overview", error.message);
            }
          },
        },
      );
    } catch (error) {
      formik.setFieldError(
        "error",
        error instanceof Error
          ? error.message
          : "An error has occurred while generating company details",
      );
    }
  };

  return (
    <>
      <div className="mx-auto flex w-full max-w-[800px] text-white">
        <div className="flex-1">
          <main className="m-0 px-0 py-0">
            <div className="mx-auto pb-8">
              <FormikProvider value={formik}>
                <Form className="relative z-20">
                  {/* Company Details Section */}
                  <div className="to-zinc-950/98 relative isolate mb-8 overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br from-zinc-900/95 p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
                    <div className="relative z-20">
                      <h2 className="mb-2 text-xl font-semibold text-white">
                        Company Details
                      </h2>
                      <p className="mb-6 text-sm text-zinc-400">
                        {companyDetail
                          ? "Edit company details"
                          : "Fill out the form to capture your company's information"}
                      </p>

                      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* Company Name */}
                        <div>
                          <label className="mb-2 block text-sm font-medium text-zinc-300">
                            Company name{" "}
                            <span className="ml-1 text-red-500">*</span>
                          </label>
                          <Field
                            name="company_name"
                            placeholder="Your Company Name"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                          />
                          {formik.errors.company_name &&
                            formik.touched.company_name && (
                              <div className="mt-1 text-sm text-red-500">
                                {formik.errors.company_name}
                              </div>
                            )}
                        </div>

                        {/* Company Website */}
                        <div>
                          <label className="mb-2 block text-sm font-medium text-zinc-300">
                            Company website{" "}
                            <span className="ml-1 text-red-500">*</span>
                          </label>
                          <Field
                            name="company_website"
                            placeholder="https://www.example.com"
                            className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                          />
                          {formik.errors.company_website &&
                            formik.touched.company_website && (
                              <div className="mt-1 text-sm text-red-500">
                                {formik.errors.company_website}
                              </div>
                            )}
                        </div>
                      </div>

                      {/* Company Address */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Company Address (CAN-SPAM requirement){" "}
                          <span className="ml-1 text-red-500">*</span>
                        </label>
                        <Field
                          name="company_address"
                          placeholder="Address"
                          className={`w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70 ${
                            formik.errors.company_address &&
                            formik.touched.company_address
                              ? "border-red-400"
                              : ""
                          }`}
                        />
                        {formik.errors.company_address &&
                          formik.touched.company_address && (
                            <div className="mt-1 text-sm text-red-500">
                              {formik.errors.company_address}
                            </div>
                          )}
                      </div>

                      {/* Company Overview */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Company Overview{" "}
                          {requireCompanyOverview && (
                            <span className="ml-1 text-red-500">*</span>
                          )}
                        </label>
                        <p className="mb-2 text-sm text-zinc-400">
                          Provide as much information as you can about your
                          company/product(s).{" "}
                          <strong>
                            If left blank, the website you provide will be
                            crawled to generate this information.
                          </strong>
                        </p>
                        <Field
                          as="textarea"
                          name="company_overview"
                          rows={6}
                          placeholder="Write a brief overview of your company..."
                          className={`w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70 ${
                            formik.errors.company_overview &&
                            formik.touched.company_overview
                              ? "border-red-400"
                              : ""
                          }`}
                        />
                        {formik.errors.company_overview &&
                          formik.touched.company_overview && (
                            <div className="mt-1 text-sm text-red-500">
                              {formik.errors.company_overview}
                            </div>
                          )}
                      </div>

                      {/* Use in Campaigns Checkbox */}
                      <div className="mb-8">
                        <label className="inline-flex items-center">
                          <Field
                            type="checkbox"
                            name="use_in_campaigns"
                            className="h-5 w-5 cursor-pointer rounded border-zinc-700 bg-zinc-900 text-teal-500 focus:ring-teal-500/70"
                          />
                          <span className="ml-2 text-sm text-zinc-300">
                            Use this info in campaigns
                          </span>
                        </label>
                      </div>

                      {/* Generate Button */}
                      <div className="mb-8 text-center">
                        <button
                          type="button"
                          onClick={generateCompanyDetails}
                          disabled={isPending || !user.canEdit}
                          className="relative inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-white transition-all hover:bg-zinc-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
                          {!isPending && (
                            <SparklesIcon className="mr-2 h-4 w-4 text-teal-400" />
                          )}

                          {/* {isPending
                              ? <Loader /> "Generating Company Details..."
                              : "Generate Company Details (via AI)"} */}
                          {isPending ? (
                            <>
                              <Loader
                                position="relative"
                                className="mr-2 !w-fit"
                                size={20}
                              />{" "}
                              Generating Company Details...
                            </>
                          ) : (
                            "Generate Company Details (via AI)"
                          )}
                        </button>
                        <p className="mt-2 text-xs text-zinc-500">
                          Pressing Generate Company Details button will auto
                          populate the fields below that you can tweak later
                        </p>
                      </div>

                      {/* Company Description */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          What does the company do?
                        </label>
                        <Field
                          as="textarea"
                          name="company_description"
                          rows={4}
                          placeholder="Describe what your company does..."
                          className={`w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70 ${
                            formik.errors.company_description &&
                            formik.touched.company_description
                              ? "border-red-400"
                              : ""
                          }`}
                        />
                        {formik.errors.company_description &&
                          formik.touched.company_description && (
                            <div className="mt-1 text-sm text-red-500">
                              {formik.errors.company_description}
                            </div>
                          )}
                      </div>

                      {/* Company Advantage */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          How is the company better than its competitors?
                        </label>
                        <Field
                          as="textarea"
                          name="competitive_advantage"
                          rows={4}
                          placeholder="Describe your competitive advantages..."
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                      </div>

                      {/* Competitors */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Who are the competitors? (provide their website URLs)
                        </label>
                        <Field
                          as="textarea"
                          name="competitors"
                          rows={3}
                          placeholder="List your main competitors..."
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                      </div>

                      {/* Buyers */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Who are your buyers? (eg. VP of Engineering)
                        </label>
                        <Field
                          name="buyers"
                          placeholder="VP of Engineering"
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                      </div>

                      {/* Users */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Who are your users if different from buyers?
                        </label>
                        <Field
                          name="users"
                          placeholder="Engineers"
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                      </div>

                      {/* Industry */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Which industry do you target?
                        </label>
                        <Field
                          name="industries"
                          placeholder="Technology"
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                      </div>

                      {/* Company's LinkedIn URL */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Company's LinkedIn URL
                        </label>
                        <Field
                          name="linkedin_url"
                          placeholder="https://www.linkedin.com/company/acme-inc"
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                        {formik.errors.linkedin_url &&
                          formik.touched.linkedin_url && (
                            <div className="mt-1 text-sm text-red-500">
                              {formik.errors.linkedin_url}
                            </div>
                          )}
                      </div>

                      {/* Company's X URL */}
                      <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-zinc-300">
                          Company's X URL
                        </label>
                        <Field
                          name="twitter_url"
                          placeholder="https://x.com/acmeinc"
                          className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:border-teal-500/70 focus:ring-1 focus:ring-teal-500/70"
                        />
                        {formik.errors.twitter_url &&
                          formik.touched.twitter_url && (
                            <div className="mt-1 text-sm text-red-500">
                              {formik.errors.twitter_url}
                            </div>
                          )}
                      </div>

                      {/* Save Button */}
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={
                            !formik.dirty ||
                            !user.canEdit ||
                            isCreateCompanyPending ||
                            isUpdateCompanyPending
                          }
                          className="relative h-[44px] min-w-[227px] rounded-md bg-[#2563eb] px-5 py-2.5 text-white transition-all hover:bg-[#1d4ed8] hover:shadow-[0_4px_12px_rgba(37, 99, 235,0.3)] disabled:cursor-not-allowed disabled:opacity-50"
                          style={{ opacity: formik.dirty ? 1 : 0.5 }}>
                          {isCreateCompanyPending || isUpdateCompanyPending ? (
                            <Loader size={20} position="relative" />
                          ) : companyDetail || isCompanySaved ? (
                            "Update Company Details"
                          ) : (
                            "Save Company Details"
                          )}
                        </button>
                      </div>

                      {/* Error Message */}
                      {formik.errors.error && (
                        <div className="mt-4 flex justify-center">
                          <div className="rounded-md bg-red-500/10 p-4 text-sm text-red-500">
                            {formik.errors.error}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Form>
              </FormikProvider>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
