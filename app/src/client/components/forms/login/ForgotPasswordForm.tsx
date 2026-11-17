"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Button } from "@/client/components/ui/button";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";

const formValues = z.object({
  email: z.string({ message: "" }),
});

export type ForgotPasswordEmailFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = FormikConfig<ForgotPasswordEmailFormValues>;

export const ForgotPasswordForm = (props: Props) => {
  return (
    <div className="space-y-4">
      <Formik validationSchema={validationSchema} {...props}>
        {({ isSubmitting, isValid, dirty }) => (
          <Form>
            <Input
              className="text-foreground bg-background"
              placeholder="john@mybusiness.com"
              label="Email Address"
              name="email"
              autoFocus
            />

            <Button
              variant="outline"
              size="xl"
              className="mt-6 w-full transform border-none bg-gradient-to-b from-[#007a42] to-[#005533] py-4 text-base text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:from-[#006239] hover:to-[#004429] hover:shadow-xl"
              type="submit"
              disabled={!isValid || !dirty}
              isLoading={isSubmitting}>
              Send password reset email
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  );
};
