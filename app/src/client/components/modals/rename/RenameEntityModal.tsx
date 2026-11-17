"use client";

import React from "react";
import { Form, Formik, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { Input, InputProps } from "@/client/components/forms/components/Input";
import { ConfirmationModalVariant } from "@/client/components/modals/confirmation/modals/ConfirmationModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Loader2 } from "lucide-react";

export type RenameEntityModalProps = Omit<
  FormikConfig<RenameEntityFormSchema>,
  "initialValues"
> & {
  initialValues?: RenameEntityFormSchema;
  modalHeader?: string;
  nameInputProps?: Omit<InputProps, "name">;
  confirmButtonText?: string;
  variant?: ConfirmationModalVariant;
};

export function RenameEntityModal(props: RenameEntityModalProps) {
  const { close } = useModal();

  const onClose = (open: boolean) => {
    if (!open) {
      close();
    }
  };

  return (
    <Dialog defaultOpen onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{props.modalHeader}</DialogTitle>
        </DialogHeader>

        <div className="py-6">
          <RenameEntityForm
            {...props}
            initialValues={props.initialValues ?? { name: "" }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const renameEntityFormSchema = z.object({
  name: z.string(),
  error: z.string().optional(),
});

export type RenameEntityFormSchema = z.infer<typeof renameEntityFormSchema>;

const validationSchema = toFormikValidationSchema(renameEntityFormSchema);

type RenameEntityFormProps = FormikConfig<RenameEntityFormSchema> & {
  nameInputProps?: Omit<InputProps, "name">;
  confirmButtonText?: string;
  variant?: ConfirmationModalVariant;
};

export function RenameEntityForm({
  nameInputProps,
  confirmButtonText = "Save",
  ...props
}: RenameEntityFormProps) {

  return (
    <Formik
      {...props}
      initialValues={props.initialValues}
      validationSchema={validationSchema}>
      {({ isSubmitting, errors }) => (
        <Form>
          <div className="flex flex-col gap-6">
            <Input name="name" {...nameInputProps} />

            <Button type="submit" disabled={isSubmitting} className="self-end">
              {isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                confirmButtonText
              )}
            </Button>

            {errors.error && (
              <div className="w-fit justify-self-center text-red-400">
                {errors.error}
              </div>
            )}
          </div>
        </Form>
      )}
    </Formik>
  );
}
