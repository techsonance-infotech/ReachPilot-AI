"use client";

import React, { useEffect, useState } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";

import { useParams, useRouter } from "next/navigation";
import { Input } from "@/client/components/forms/components/Input";
import { AxiosError } from "axios";
import {
  useConnectMailbox,
  useReconnectMailbox,
  useTestIMAP,
  useTestSMTP,
} from "@/client/api/mutations/mailbox";
import { Card } from "../ui/card";
import { MailboxBackButton } from "./MailboxBackButton";
import { Button } from "../ui/button";
import { Mail } from "lucide-react";
import { AddMailboxStepsWizard } from "./AddMailboxStepsWizard";
import { Step, useControls } from "react-decision-tree-flow";
import { mailboxWizardTree } from "../wizards/mailbox/AnyMailboxWizard";
import { FormLabel } from "../ui/form-label";
import { Alert, AlertDescription } from "../ui/alert";
import { CircleAlert } from "lucide-react";

const formValues = z.object({
  imap_username: z.string(),
  imap_password: z.string(),
  imap_host: z.string(),
  imap_port: z.number(),
  smtp_username: z.string(),
  smtp_password: z.string(),
  smtp_host: z.string(),
  smtp_port: z.number(),
});

const validationSchema = toFormikValidationSchema(formValues);

export type SmtpImapDefaultValues = {
  imap_username: string;
  imap_password: string;
  imap_host: string;
  imap_port: number;
  smtp_username: string;
  smtp_password: string;
  smtp_host: string;
  smtp_port: number;
};

const initialFormValues: SmtpImapDefaultValues = {
  imap_username: "",
  imap_password: "",
  imap_host: "",
  imap_port: 993,
  smtp_username: "",
  smtp_password: "",
  smtp_host: "",
  smtp_port: 587,
};

type Props = {
  initialValues?: SmtpImapDefaultValues;
};

const steps = {
  imapStep: 2,
  smtpStep: 3,
};

export default function AddSmtpImapMailbox({ initialValues }: Props) {
  const params = useParams<{ mailboxId?: string }>();
  const {
    back: goBack,
    destinations: { smtpStep: goToSmtpStep },
    step,
  } = useControls<typeof mailboxWizardTree>();

  const mailboxId = params?.mailboxId;

  const [smtpError, setSmtpError] = useState("");
  const [imapError, setImapError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [smtpVerified, setSMTPVerified] = useState(false);
  const [imapVerified, setIMAPVerified] = useState(false);
  const router = useRouter();

  const { mutateAsync: connectMailbox, isPending } = useConnectMailbox();

  const { mutateAsync: updateMailbox, isPending: isUpdatePending } =
    useReconnectMailbox();

  const { mutateAsync: testSMTPConnection, isPending: smtpTestPending } =
    useTestSMTP();

  const { mutateAsync: testIMAPConnection, isPending: imapTestPending } =
    useTestIMAP();

  const onSubmit = async (values: SmtpImapDefaultValues) => {
    setImapError("");
    setSmtpError("");
    setGeneralError("");

    try {
      if (!mailboxId) {
        await connectMailbox({
          email: values.smtp_username || values.imap_username,
          provider: "custom",
          smtpHost: values.smtp_host,
          smtpPort: values.smtp_port,
          smtpUsername: values.smtp_username,
          smtpPassword: values.smtp_password,
          imapHost: values.imap_host,
          imapPort: values.imap_port,
          imapUsername: values.imap_username,
          imapPassword: values.imap_password,
        });
      } else {
        await updateMailbox({
          mailboxId: mailboxId,
          body: {
            email: values.smtp_username || values.imap_username,
            provider: "custom",
            smtpHost: values.smtp_host,
            smtpPort: values.smtp_port,
            smtpUsername: values.smtp_username,
            smtpPassword: values.smtp_password,
            imapHost: values.imap_host,
            imapPort: values.imap_port,
            imapUsername: values.imap_username,
            imapPassword: values.imap_password,
          },
        });
      }

      router.replace("/mailboxes");
    } catch (err) {
      if (!(err instanceof AxiosError)) {
        setGeneralError("An unknown error has occurred");
        return;
      }

      const type = err.response?.data.type;
      const errorMessage = err.response?.data.error;

      if (type === "smtp") {
        setSmtpError(errorMessage);
      } else if (type === "imap") {
        setImapError(errorMessage);
      } else {
        // General connection error that doesn't fit into SMTP/IMAP categories
        setGeneralError(errorMessage || err.message || "Failed to connect mailbox");
      }
    }
  };

  const handleNext = async () => {
    // Trigger validation for IMAP step form fields
    const invalidFields = await formik.setTouched(
      {
        imap_username: true,
        imap_host: true,
        imap_password: true,
        imap_port: true,
      },
      true,
    );

    if (invalidFields && Object.keys(invalidFields).length > 0) {
      if (
        invalidFields["imap_username"] ||
        invalidFields["imap_password"] ||
        invalidFields["imap_host"] ||
        invalidFields["imap_port"]
      ) {
        return;
      }
    }

    goToSmtpStep();
  };

  const onClickTestSMTPConnection = async () => {
    const invalidFields = await formik.setTouched(
      {
        smtp_username: true,
        smtp_host: true,
        smtp_password: true,
        smtp_port: true,
      },
      true,
    );
    if (invalidFields && Object.keys(invalidFields).length > 0) {
      if (
        invalidFields["smtp_username"] ||
        invalidFields["smtp_password"] ||
        invalidFields["smtp_host"] ||
        invalidFields["smtp_port"]
      ) {
        return;
      }
    }

    setSmtpError("");
    try {
      await testSMTPConnection({
        email: formik.values.smtp_username,
        provider: "custom",
        smtpHost: formik.values.smtp_host,
        smtpPort: formik.values.smtp_port,
        smtpUsername: formik.values.smtp_username,
        smtpPassword: formik.values.smtp_password,
        imapHost: formik.values.imap_host,
        imapPort: formik.values.imap_port,
        imapUsername: formik.values.imap_username,
        imapPassword: formik.values.imap_password,
      });
      setSMTPVerified(true);
    } catch (err) {
      if (err instanceof AxiosError) {
        setSmtpError(err.response?.data?.error || err.message || "Failed to test SMTP connection");
      } else {
        setSmtpError("An unknown error occurred while testing SMTP connection");
      }
    }
  };
  const onClickTestIMAPConnection = async () => {
    const invalidFields = await formik.setTouched(
      {
        imap_username: true,
        imap_host: true,
        imap_password: true,
        imap_port: true,
      },
      true,
    );

    if (invalidFields && Object.keys(invalidFields).length > 0) {
      if (
        invalidFields["imap_username"] ||
        invalidFields["imap_password"] ||
        invalidFields["imap_host"] ||
        invalidFields["imap_port"]
      ) {
        return;
      }
    }

    setImapError("");
    try {
      await testIMAPConnection({
        email: formik.values.imap_username,
        provider: "custom",
        smtpHost: formik.values.smtp_host,
        smtpPort: formik.values.smtp_port,
        smtpUsername: formik.values.smtp_username,
        smtpPassword: formik.values.smtp_password,
        imapHost: formik.values.imap_host,
        imapPort: formik.values.imap_port,
        imapUsername: formik.values.imap_username,
        imapPassword: formik.values.imap_password,
      });
      setIMAPVerified(true);
    } catch (err) {
      if (err instanceof AxiosError) {
        setImapError(err.response?.data?.error || err.message || "Failed to test IMAP connection");
      } else {
        setImapError("An unknown error occurred while testing IMAP connection");
      }
    }
  };

  const formik = useFormik<SmtpImapDefaultValues>({
    initialValues: initialValues ?? initialFormValues,
    onSubmit,
    validationSchema,
  });

  useEffect(() => {
    if (imapVerified) {
      setIMAPVerified(false);
    }

    if (smtpVerified) {
      setSMTPVerified(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values]);

  useEffect(() => {
    if (!formik.touched.smtp_username) {
      formik.setFieldValue("smtp_username", formik.values.imap_username);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.imap_username]);

  useEffect(() => {
    if (!formik.touched.smtp_password) {
      formik.setFieldValue("smtp_password", formik.values.imap_password);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.imap_password]);

  const handleBack = () => {
    if (step === "imapStep") {
      return router.back();
    }

    goBack();
  };

  return (
    <div className="mx-auto py-12 lg:max-w-[35rem]">
      <FormikProvider value={formik}>
        <Form>
          <AddMailboxStepsWizard provider="any" currentStep={steps[step]} />
          <Step name="imapStep">
            <Card
              className="mx-auto w-full max-w-3xl rounded-2xl p-0"
              style={{
                boxShadow: "0 15px 35px rgba(0, 0, 0, 0.9)",
              }}>
              <div className="p-10">
                <CardHeader
                  title="IMAP"
                  description="Configure IMAP Settings"
                  isVerified={imapVerified}
                />

                <div className="mt-8">
                  <div className="relative w-full">
                    <FormLabel isRequired>Username</FormLabel>

                    <Input
                      autoComplete="off"
                      name="imap_username"
                      placeholder="alex@example.com"
                      className="px-4 py-6 placeholder:text-gray-500"
                    />
                  </div>

                  <div className="mt-5">
                    <div className="relative w-full">
                      <FormLabel isRequired>Password</FormLabel>

                      <Input
                        autoComplete="new-password"
                        type="password"
                        name="imap_password"
                        placeholder="Password"
                        className="px-4 py-6 placeholder:text-gray-500"
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex gap-5">
                    <div className="relative w-full">
                      <FormLabel isRequired>IMAP Host</FormLabel>

                      <Input
                        name="imap_host"
                        placeholder="imap.domain.com"
                        className="px-4 py-6 placeholder:text-gray-500"
                      />
                    </div>

                    <div className="relative w-full">
                      <FormLabel isRequired>IMAP Port</FormLabel>

                      <Input
                        type="number"
                        name="imap_port"
                        placeholder="993"
                        className="px-4 py-6 placeholder:text-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {imapError && (
                  <Alert variant="destructive" className="mt-4">
                    <CircleAlert className="h-4 w-4" />
                    <AlertDescription>
                      <span className="font-semibold">Connection error:</span>{" "}
                      {imapError}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="mb-5 mt-10 flex items-center justify-center">
                  <Button
                    variant="muted"
                    type="button"
                    onClick={() => {
                      onClickTestIMAPConnection();
                    }}
                    disabled={imapVerified}
                    isLoading={imapTestPending}>
                    {imapTestPending ? "Testing IMAP" : "Test IMAP connection"}
                  </Button>
                </div>
              </div>
              <div className="border-border flex items-center justify-between gap-4 border-t px-10 py-5">
                <MailboxBackButton onClick={handleBack} />
                <Button type="button" onClick={handleNext}>
                  Next
                </Button>
              </div>
            </Card>
          </Step>

          <Step name="smtpStep">
            <Card
              className="mx-auto mt-16 w-full max-w-3xl rounded-2xl p-0"
              style={{
                boxShadow: "0 15px 35px rgba(0, 0, 0, 0.9)",
              }}>
              <div className="p-10">
                <CardHeader
                  title="SMTP"
                  description="Configure SMTP Settings"
                  isVerified={smtpVerified}
                />
                <div className="mt-8">
                  <div className="relative w-full">
                    <FormLabel isRequired>Username</FormLabel>

                    <Input
                      autoComplete="off"
                      name="smtp_username"
                      placeholder="alex@example.com"
                      className="px-4 py-6 placeholder:text-gray-500"
                    />
                  </div>

                  <div className="mt-5">
                    <div className="relative w-full">
                      <FormLabel isRequired>Password</FormLabel>
                      <Input
                        autoComplete="new-password"
                        type="password"
                        name="smtp_password"
                        placeholder="Password"
                        className="px-4 py-6 placeholder:text-gray-500"
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex gap-5">
                    <div className="relative w-full">
                      <FormLabel isRequired>SMTP Host</FormLabel>
                      <Input
                        name="smtp_host"
                        placeholder="smtp.domain.com"
                        className="px-4 py-6 placeholder:text-gray-500"
                      />
                    </div>

                    <div className="relative w-full">
                      <FormLabel isRequired>SMTP Port</FormLabel>
                      <Input
                        type="number"
                        name="smtp_port"
                        placeholder="587"
                        className="px-4 py-6 placeholder:text-gray-500"
                      />
                    </div>
                  </div>
                </div>
                {smtpError && (
                  <Alert variant="destructive" className="mt-4">
                    <CircleAlert className="h-4 w-4" />
                    <AlertDescription>
                      <span className="font-semibold">Connection error:</span>{" "}
                      {smtpError}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="m-4 mt-10 flex items-center justify-center">
                  <Button
                    variant="muted"
                    type="button"
                    onClick={() => {
                      onClickTestSMTPConnection();
                    }}
                    isLoading={smtpTestPending}
                    disabled={smtpVerified}>
                    {smtpTestPending ? "Testing SMTP" : "Test SMTP connection"}
                  </Button>
                </div>
              </div>

              <div className="border-border border-t px-10 py-5">
                {generalError && (
                  <Alert variant="destructive" className="mb-4">
                    <CircleAlert className="h-4 w-4" />
                    <AlertDescription>
                      <span className="font-semibold">Connection failed:</span>{" "}
                      {generalError}
                    </AlertDescription>
                  </Alert>
                )}
                <div className="flex items-center justify-between gap-4">
                  <MailboxBackButton onClick={handleBack} />
                  <Button type="submit" isLoading={isPending || isUpdatePending}>
                    {mailboxId ? "Reconnect" : "Save"}
                  </Button>
                </div>
              </div>
            </Card>
          </Step>
        </Form>
      </FormikProvider>
    </div>
  );
}

const CardHeader = ({
  title,
  description,
  isVerified,
}: {
  title: string;
  description: string;
  isVerified?: boolean;
}) => {
  return (
    <div className="flex items-center gap-6">
      <div className="rounded-full bg-white/10 p-3">
        <Mail className="h-7 w-7" />
      </div>

      <div className="flex flex-col items-start">
        <div className="flex items-center gap-2 text-2xl font-bold">
          {title}{" "}
          {isVerified && (
            <CheckCircleIcon className="size-5 text-green-500 transition-all duration-200" />
          )}
        </div>

        <div className="text-muted-foreground mt-0.5 text-base">
          {description}
        </div>
      </div>
    </div>
  );
};
