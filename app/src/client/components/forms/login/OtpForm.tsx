"use client";

import { Input } from "@/client/components/forms/components/Input";
import config from "@/config";
import { Button } from "@/client/components/ui/button";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";

const formValues = z.object({
  otp: z.string({
    message: "",
  }),
});

export type OtpFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = FormikConfig<OtpFormValues> & {
  isOtpSubmitting?: boolean;
};

export function OtpForm({ isOtpSubmitting, ...props }: Props) {
  return (
    <Formik validationSchema={validationSchema} {...props}>
      {({ isSubmitting, isValid, dirty }) => (
        <Form className="space-y-4">
          <Input
            className="text-foreground bg-background"
            name="otp"
            label={`Please enter the code from ${config.appName}'s email`}
            autoFocus
          />
          <Button
            variant="outline"
            size="xl"
            className="mt-4 w-full transform border-none bg-gradient-to-b from-[#3b82f6] to-[#2563eb] py-4 text-base text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:from-[#2563eb] hover:to-[#1d4ed8] hover:shadow-xl"
            type="submit"
            disabled={!(isValid && dirty) || isOtpSubmitting}
            isLoading={isSubmitting || isOtpSubmitting}>
            Confirm
          </Button>
        </Form>
      )}
    </Formik>
  );
}
