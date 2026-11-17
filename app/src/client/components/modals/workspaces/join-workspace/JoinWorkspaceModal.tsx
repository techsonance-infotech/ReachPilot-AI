"use client";

import React from "react";
import { Form, Formik, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { Input } from "@/client/components/forms/components/Input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";

export type JoinWorkspaceModalProps = Omit<
  FormikConfig<JoinWorkspaceFormSchema>,
  "initialValues"
> & { initialValues?: JoinWorkspaceFormSchema };

export function JoinWorkspaceModal(props: JoinWorkspaceModalProps) {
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
          <DialogTitle>Join new workspace</DialogTitle>
        </DialogHeader>

        <div className="py-6">
          <JoinWorkspaceForm
            {...props}
            initialValues={props.initialValues ?? { token: "" }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const joinWorkspaceformSchema = z.object({
  token: z.string(),
  error: z.string().optional(),
});

export type JoinWorkspaceFormSchema = z.infer<typeof joinWorkspaceformSchema>;

const validationSchema = toFormikValidationSchema(joinWorkspaceformSchema);

type JoinWorkspaceFormProps = FormikConfig<JoinWorkspaceFormSchema>;

export function JoinWorkspaceForm(props: JoinWorkspaceFormProps) {
  return (
    <Formik
      {...props}
      initialValues={props.initialValues}
      validationSchema={validationSchema}>
      {({ isSubmitting, errors }) => (
        <Form>
          <div className="flex flex-col gap-6">
            <Input
              name="token"
              placeholder="abcdefghijklmnop"
              label="Invitation code"
            />

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Joining..." : "Join"}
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
