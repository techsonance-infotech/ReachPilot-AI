"use client";

import { Form, FormikProvider, useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { toFormikValidationSchema } from "zod-formik-adapter";
import {
  useCreateLinkedinSellerPersona,
  useCreateSellerPersona,
  useDeleteLinkedinSellerPersona,
  useGrabSellerPersonaProfilePic,
  useUpdateMailboxSellerPersona,
  useUpdateSellerPersona,
} from "@/client/api/mutations/seller-persona";
import {
  CreateSellerPersonaBody,
  SellerPersonaUpdateBody,
} from "@/common/models/api/sellerPersonas/generate";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import FormikErrorFocus from "formik-error-focus";
import { useFormContext } from "@/context/FormContextType";
import { BackButton } from "../common/BackButton";
import { Button } from "../ui/button";
import { Check } from "lucide-react";
import { Spinner } from "../ui/spinner";
import { Alert, AlertDescription } from "../ui/alert";
import { AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { MailboxRow } from "@reachpilot-ai/db";
import { useUser } from "@/client/hooks/useUser";
import {
  LinkedInAccount,
  PersonaFormValues,
  personaFormValues,
} from "./formTypes";
import { BasicInformationSection } from "./BasicInformationSection";
import { ContactSocialSection } from "./ContactSocialSection";
import { PersonaProfileSection } from "./PersonaProfileSection";

// Initial values for the form
const initialValues: PersonaFormValues = {
  name: "",
  title: "",
  company_name: "",
  company_url: "",
  company_phone_number: "",
  meeting_url: "",
  owner_email: "",
  goals: "",
  linkedin_url: "",
  product_description: "",
  tone: "",
  responsibilities: "",
  signature_html: "",
  mailboxes: [],
  linkedin_account: undefined,
};

interface Props {
  sellerPersona?: SellerPersonaRowWithMailboxes | null;
  mailboxes?: Pick<MailboxRow, "id" | "email">[];
  linkedinAccounts: LinkedInAccount[];
  mailboxIds?: { mailbox_id: string }[];
}

export default function SellerPersonaForm({
  sellerPersona,
  mailboxes,
  linkedinAccounts,
}: Props) {
  const user = useUser();

  const {
    mutateAsync: createSellerPersona,
    isPending: isSellerPersonaCreationPending,
  } = useCreateSellerPersona();
  const {
    mutateAsync: updateSellerPersona,
    isPending: isSellerPersonaUpdatePending,
  } = useUpdateSellerPersona();
  const {
    mutateAsync: updateMailboxSellerPersona,
    isPending: isMailboxSellerPersonaUpdatePending,
  } = useUpdateMailboxSellerPersona(sellerPersona?.id ?? "");

  const { mutateAsync: createLinkedinSellerPersona } =
    useCreateLinkedinSellerPersona();
  const { mutateAsync: deleteLinkedinSellerPersonaRelation } =
    useDeleteLinkedinSellerPersona(
      user.user?.id,
      user.user?.app_metadata?.current_workspace_id,
    );
  const {
    mutateAsync: grabSellerPersonaProfilePic,
    isPending: isGrabbingSellerPersonaProfilePic,
  } = useGrabSellerPersonaProfilePic();
  const [showUnsavedChangesModal, setShowUnsavedChangesModal] = useState(false);

  const { setIsDirty } = useFormContext();

  const formik = useFormik<PersonaFormValues>({
    initialValues: initialValues,
    onSubmit: async (values) => {
      onSubmit(values);
    },
    validationSchema: toFormikValidationSchema(personaFormValues),
  });

  const router = useRouter();

  const compareFormValues = (
    formikValues: typeof formik.values,
    sellerPersona: SellerPersonaRowWithMailboxes,
  ) => {
    return Object.keys(formikValues).some((key) => {
      const formValue = formikValues[key as keyof typeof formikValues];
      const detailValue = sellerPersona[key as keyof typeof sellerPersona];
      const formattedDetailValue = Array.isArray(detailValue)
        ? key === "mailboxes"
          ? detailValue.map((mailbox) => {
              if (typeof mailbox !== "string" && "id" in mailbox) {
                return mailbox.id;
              }
              return mailbox;
            })
          : Array.isArray(formValue)
            ? detailValue
            : detailValue.join("\r\n")
        : (detailValue ?? "");

      if (Array.isArray(formValue) && Array.isArray(formattedDetailValue)) {
        if (formValue.length !== formattedDetailValue.length) {
          return true;
        }
        return formValue.some(
          (value, index) => value !== formattedDetailValue[index],
        );
      }

      return formValue !== formattedDetailValue;
    });
  };

  useEffect(() => {
    if (Object.keys(formik.touched).length > 0 && formik.dirty) {
      if (sellerPersona) {
        const hasChanges = compareFormValues(formik.values, sellerPersona);
        setIsDirty(hasChanges);
      } else {
        setIsDirty(true);
      }
    } else {
      setIsDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.dirty, formik.touched, sellerPersona, formik.values]);

  useEffect(() => {
    if (!sellerPersona) {
      return;
    }

    formik.setValues({
      company_name: sellerPersona.company_name,
      name: sellerPersona.name,
      linkedin_url: sellerPersona.linkedin_url ?? "",
      goals: sellerPersona.goals?.join("\r\n") ?? "",
      responsibilities: sellerPersona.responsibilities?.join("\r\n") ?? "",
      owner_email: sellerPersona.owner_email ?? "",
      title: sellerPersona.title,
      company_url: sellerPersona.company_url ?? "",
      product_description: sellerPersona.product_description ?? "",
      tone: sellerPersona.tone ?? "",
      meeting_url: sellerPersona.meeting_url ?? "",
      company_phone_number: sellerPersona.company_phone_number ?? "",
      email_psychology: sellerPersona.email_psychology ?? [],
      signature_html: sellerPersona.signature_html,
      mailboxes: sellerPersona.mailboxes.map((mailbox) => mailbox.id),
      linkedin_account:
        sellerPersona.linkedin_accounts
          ?.map((account) => account.id)
          .filter((id) => id !== undefined) ?? [],
      photo_url: sellerPersona.photo_url ?? "",
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerPersona, mailboxes]);

  const validateBeforeSubmit = async () => {
    const touchedFields = Object.keys(formik.values).reduce(
      (acc, key) => {
        acc[key] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    );
    formik.setTouched(touchedFields);

    const errors = await formik.validateForm();
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (values: PersonaFormValues) => {
    const sellerPersonaData: CreateSellerPersonaBody = {
      ...values,
      goals: !values.goals?.includes("\r")
        ? values.goals?.split("\n")
        : values.goals.split("\r\n"),
      responsibilities: !values.responsibilities?.includes("\r")
        ? values.responsibilities?.split("\n")
        : values.responsibilities.split("\r\n"),
      signature_html: values.signature_html ?? "",
      signature_text: values.signature_html ?? "",
      email_psychology: values.email_psychology,
      company_url: values.company_url,
      name: values.name,
      product_description: values.product_description,
      tone: values.tone ?? "",
      company_phone_number: values.company_phone_number,
      meeting_url: values.meeting_url ?? "",
    };

    if (sellerPersona) {
      const updateSellerPersonaData: SellerPersonaUpdateBody = {
        ...sellerPersonaData,
        id: sellerPersona.id,
      };

      if (values.mailboxes) {
        await updateMailboxSellerPersona({
          personaId: sellerPersona.id,
          mailboxIds: values.mailboxes,
        });
      }

      // Handle LinkedIn account associations
      const currentLinkedInAccounts =
        sellerPersona.linkedin_accounts
          ?.map((account) => account.id)
          .filter((id) => id !== undefined) ?? [];
      const newLinkedInAccounts =
        values.linkedin_account?.filter((id) => id !== undefined) ?? [];

      // If the associations have changed, remove all current ones and recreate the new ones
      const hasChanged =
        currentLinkedInAccounts.length !== newLinkedInAccounts.length ||
        currentLinkedInAccounts.some(
          (id) => !newLinkedInAccounts.includes(id),
        ) ||
        newLinkedInAccounts.some((id) => !currentLinkedInAccounts.includes(id));

      if (hasChanged) {
        // Remove all current associations if there were any
        if (currentLinkedInAccounts.length > 0) {
          await deleteLinkedinSellerPersonaRelation({
            personaId: sellerPersona.id,
          });
        }

        // Create new associations
        for (const linkedinId of newLinkedInAccounts) {
          await createLinkedinSellerPersona({
            personaId: sellerPersona.id,
            linkedin_id: linkedinId,
          });
        }
      }

      return updateSellerPersona(updateSellerPersonaData, {
        onSuccess: () => {
          formik.setTouched({});
          toast.success("Sender persona updated successfully");
          window.scrollTo({ top: 0, behavior: "smooth" });
          router.back();
        },
        onError: (error) => {
          formik.setFieldError(
            "error",
            error instanceof Error
              ? error.message
              : "An error has occurred while updating sender persona",
          );
        },
      });
    } else {
      const linkedInAccounts =
        values.linkedin_account?.filter((id) => id !== undefined) ?? [];
      const firstLinkedInAccount = linkedInAccounts[0];
      const additionalLinkedInAccounts = linkedInAccounts.slice(1);

      const newPersona = await createSellerPersona(
        {
          createSellerPersonaBody: sellerPersonaData,
          mailbox_ids: values.mailboxes,
          linkedin_id: firstLinkedInAccount,
        },
        {
          onError: (error) => {
            formik.setFieldError(
              "error",
              error instanceof Error
                ? error.message
                : "An error has occurred while creating sender persona",
            );
          },
        },
      );

      // Create additional LinkedIn associations
      if (newPersona && additionalLinkedInAccounts.length > 0) {
        for (const linkedinId of additionalLinkedInAccounts) {
          await createLinkedinSellerPersona({
            personaId: newPersona.id,
            linkedin_id: linkedinId,
          });
        }
      }

      if (newPersona) {
        formik.setTouched({});
        toast.success("Sender persona created successfully");
        router.back();
      }
    }
  };

  const handleGrabProfilePic = async () => {
    const { owner_email, linkedin_url } = formik.values;
    const errors: Record<string, string> = {};

    if (!owner_email) {
      errors.owner_email = "email is required";
    }

    if (!linkedin_url) {
      errors.linkedin_url = "LinkedIn URL is required";
    }

    const hasErrors = Object.keys(errors).length > 0;

    if (hasErrors) {
      formik.setTouched({
        owner_email: true,
        linkedin_url: true,
      });
      formik.setErrors(errors);
      return;
    }

    const profilePic = await grabSellerPersonaProfilePic({
      linkedin_url,
      email: owner_email,
    });

    formik.setFieldValue("photo_url", profilePic);
  };

  return (
    <div className="mx-auto mt-8 max-w-4xl px-6">
      <BackButton
        iconType="chevron"
        variant="ghost"
        className="mb-6 h-5 border-0 p-0 text-zinc-400 hover:bg-transparent hover:text-white"
        label=""
      />
      <div className="">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="mb-1 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-2xl font-bold text-transparent">
              {sellerPersona ? "Edit" : "Create"} Persona Profile
            </h1>
            <p className="text-sm text-zinc-400">
              {sellerPersona
                ? "Edit details to update persona"
                : "Fill out the details to create a new persona"}
            </p>
          </div>
        </div>

        <FormikProvider value={formik}>
          <FormikErrorFocus
            offset={0}
            focusDelay={0}
            duration={0}
            // @ts-expect-error FormikErrorFocus has type incompatibility with Formik
            formik={formik}
          />
          <Form className="mx-auto">
            <BasicInformationSection
              formik={formik}
              isGrabbingSellerPersonaProfilePic={
                isGrabbingSellerPersonaProfilePic
              }
              grabProfilePic={handleGrabProfilePic}
            />

            <ContactSocialSection
              formik={formik}
              mailboxes={mailboxes}
              linkedinAccounts={linkedinAccounts}
              sellerPersona={sellerPersona}
            />

            <PersonaProfileSection formik={formik} />

            <div className="mb-10 flex justify-end space-x-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="h-auto !px-6 !py-2.5 text-base"
                onClick={() => router.back()}
                disabled={
                  isSellerPersonaCreationPending ||
                  isSellerPersonaUpdatePending ||
                  isMailboxSellerPersonaUpdatePending
                }>
                Cancel
              </Button>

              <Button
                type="button"
                className="h-auto gap-0 bg-[#2563eb] !px-6 !py-2.5 text-base hover:bg-opacity-90"
                disabled={
                  !user.canEdit ||
                  isSellerPersonaCreationPending ||
                  isSellerPersonaUpdatePending ||
                  isMailboxSellerPersonaUpdatePending
                }
                onClick={async () => {
                  if (await validateBeforeSubmit()) {
                    formik.handleSubmit();
                  }
                }}>
                {isSellerPersonaCreationPending ||
                isSellerPersonaUpdatePending ||
                isMailboxSellerPersonaUpdatePending ? (
                  <Spinner className="mr-2 h-4 w-4" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                {sellerPersona ? "Update" : "Save"} Persona
              </Button>
            </div>

            {formik.errors.error && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{formik.errors.error}</AlertDescription>
              </Alert>
            )}
          </Form>
        </FormikProvider>

        <Dialog
          open={showUnsavedChangesModal}
          onOpenChange={setShowUnsavedChangesModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-orange-500">
                Unsaved Changes
              </DialogTitle>
              <DialogDescription>
                You have unsaved changes. Are you sure you want to leave this
                Settings page?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-3">
              <Button
                variant="destructive"
                onClick={() => {
                  setShowUnsavedChangesModal(false);
                  router.back();
                }}>
                Leave
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowUnsavedChangesModal(false)}>
                Stay
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
