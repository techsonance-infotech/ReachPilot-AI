"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Button } from "../../ui/button";
import { Loader2 } from "lucide-react";

const formValues = z
  .object({
    newPassword: z
      .string({ message: "" })
      .min(6, "Password must be at least 6 characters long"),
    confirmPassword: z.string({ message: "" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = { isDisabled?: boolean } & FormikConfig<ResetPasswordFormValues>;

export const ResetPasswordForm = ({ isDisabled, ...props }: Props) => {
  return (
    <Formik validationSchema={validationSchema} {...props}>
      {({ isSubmitting }) => (
        <Form>
          <div className="flex flex-col gap-5">
            <Input
              placeholder="New Password"
              label="New Password"
              size="lg"
              name="newPassword"
              type="password"
              disabled={isDisabled}
              autoFocus
            />
            <Input
              placeholder="Confirm Password"
              label="Confirm Password"
              size="lg"
              name="confirmPassword"
              type="password"
              disabled={isDisabled}
            />
          </div>

          <Button
            className="mt-8 w-full"
            type="submit"
            disabled={isSubmitting || isDisabled}>
            {isSubmitting ? (
              <Loader2 className="animate-spin" />
            ) : (
              "Reset Password"
            )}
          </Button>
        </Form>
      )}
    </Formik>
  );
};
