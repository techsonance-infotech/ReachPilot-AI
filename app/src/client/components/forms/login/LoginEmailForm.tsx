"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Button } from "@/client/components/ui/button";

const formValues = z.object({
  email: z.string({ message: "" }),
  password: z.string({ message: "" }),
});

export type LoginEmailFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = {
  onClickResetPassword: () => void;
} & FormikConfig<LoginEmailFormValues>;

export const LoginEmailForm = ({ onClickResetPassword, ...props }: Props) => {
  return (
    <Formik validationSchema={validationSchema} {...props}>
      {({ isSubmitting }) => (
        <Form className="space-y-4">
          <Input
            className="text-foreground bg-background"
            placeholder="john@mybusiness.com"
            label="Business Email Address"
            name="email"
            autoFocus
          />

          <Input
            className="text-foreground bg-background"
            placeholder="********"
            label="Password"
            name="password"
            type="password"
          />

          <div className="flex justify-end">
            <Button
              type="button"
              variant="link"
              onClick={onClickResetPassword}
              className="text-muted-foreground hover:text-primary h-auto p-0 text-sm">
              Forgot your password?
            </Button>
          </div>

          <Button
            type="submit"
            variant="outline"
            size="xl"
            className="mt-4 w-full transform border-none bg-gradient-to-b from-[#3b82f6] to-[#2563eb] py-4 text-base text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:from-[#2563eb] hover:to-[#1d4ed8] hover:shadow-xl"
            isLoading={isSubmitting}>
            Sign in
          </Button>
        </Form>
      )}
    </Formik>
  );
};
