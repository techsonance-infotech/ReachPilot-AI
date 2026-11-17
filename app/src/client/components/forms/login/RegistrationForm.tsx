"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Button } from "@/client/components/ui/button";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";

const formValues = z
  .object({
    email: z
      .string()
      .email({ message: "Please provide a valid email address" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters long" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type RegistrationFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = FormikConfig<RegistrationFormValues>;

export const RegistrationForm = (props: Props) => {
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

          <Input
            className="text-foreground bg-background"
            placeholder="********"
            label="Confirm Password"
            name="confirmPassword"
            type="password"
          />

          <Button
            type="submit"
            variant="outline"
            size="xl"
            className="mt-6 w-full transform border-none bg-gradient-to-b from-[#007a42] to-[#005533] py-4 text-base text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:from-[#006239] hover:to-[#004429] hover:shadow-xl"
            isLoading={isSubmitting}>
            Register
          </Button>
        </Form>
      )}
    </Formik>
  );
};
