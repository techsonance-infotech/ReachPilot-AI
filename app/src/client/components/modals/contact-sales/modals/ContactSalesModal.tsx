"use client";

import React, { useState } from "react";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/forms/components/Input";
import { Textarea } from "@/client/components/forms/components/Textarea";
import { Button } from "@/client/components/ui/button";
import { Form, FormikProvider, useFormik } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { AlertCircle, CheckCircle, Send } from "lucide-react";
import { submitContactSalesInquiry } from "@/client/services/api/contact-sales";

const contactSalesFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  companyName: z.string().trim().min(1, "Company name is required"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  message: z.string().trim().min(1, "Message is required"),
});

export type ContactSalesFormValues = z.infer<typeof contactSalesFormSchema>;

export type ContactSalesModalProps = {
  onSubmit?: (values: ContactSalesFormValues) => Promise<void>;
  onSuccess?: () => void;
};

export function ContactSalesModal({
  onSubmit,
  onSuccess,
}: ContactSalesModalProps) {
  const { close } = useModal();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = onSubmit || submitContactSalesInquiry;

  const formik = useFormik<ContactSalesFormValues>({
    initialValues: {
      name: "",
      companyName: "",
      email: "",
      message: "",
    },
    validationSchema: toFormikValidationSchema(contactSalesFormSchema),
    onSubmit: async (values) => {
      try {
        setErrorMessage(null);
        await handleSubmit(values);

        // Always mark as contacted in localStorage on successful submission
        if (typeof window !== "undefined") {
          localStorage.setItem("hasContactedSales", "true");
        }

        setIsSubmitted(true);
        onSuccess?.();
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        );
      }
    },
  });

  const handleClose = () => {
    close();
  };

  if (isSubmitted) {
    return (
      <Dialog open={true} onOpenChange={handleClose}>
        <DialogContent className="border border-zinc-800 bg-zinc-900 sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
            <DialogTitle className="text-white">Thank You!</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Your request has been submitted. Our team will get back to you as
              soon as possible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={handleClose}
              className="w-full border-blue-500/50 bg-blue-500/10 hover:bg-blue-500 hover:text-white">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className="border border-zinc-800 bg-zinc-900 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Contact Sales</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Tell us about your needs and we'll get back to you with a customized
            solution.
          </DialogDescription>
        </DialogHeader>

        <FormikProvider value={formik}>
          <Form className="space-y-4">
            <div className="space-y-4">
              <Input
                name="name"
                label="Full Name"
                placeholder="Enter your full name"
                required
                fast
              />

              <Input
                name="companyName"
                label="Company Name"
                placeholder="Enter your company name"
                required
                fast
              />

              <Input
                name="email"
                label="Email Address"
                type="email"
                placeholder="Enter your email address"
                required
                fast
                className="bg-background"
              />

              <Textarea
                name="message"
                label="Message"
                placeholder="Tell us about your specific needs or questions..."
                rows={4}
                fast
                required
                className="bg-transparent"
              />
            </div>

            {errorMessage && (
              <div className="flex items-center gap-2 rounded-md border border-red-500/20 bg-red-500/10 p-3 text-red-400">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">{errorMessage}</span>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={formik.isSubmitting}
                className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" disabled={formik.isSubmitting}>
                {formik.isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-700 border-t-white"></div>
                    Sending...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Send Inquiry
                  </div>
                )}
              </Button>
            </DialogFooter>
          </Form>
        </FormikProvider>
      </DialogContent>
    </Dialog>
  );
}
