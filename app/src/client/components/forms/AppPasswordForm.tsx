import { Input } from "@/client/components/forms/components/Input";
import { Form, Formik, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { MailboxBackButton } from "../mailboxes/MailboxBackButton";
import { Button } from "../ui/button";
import { Alert, AlertDescription } from "../ui/alert";
import { CircleAlert } from "lucide-react";

export const AppPasswordFormSchema = z.object({
  email: z.string().trim().min(1, "Required").email(),
  appPassword: z.string().trim().min(1, "Required").length(16, {
    message: "App password must be 16 characters long",
  }),
});

export type AppPasswordFormValues = z.infer<typeof AppPasswordFormSchema>;

const validationSchema = toFormikValidationSchema(AppPasswordFormSchema);

const initialValues: AppPasswordFormValues = {
  email: "",
  appPassword: "",
};

type Props = {
  onClickBack?(): void;
  emailPlaceholder?: string;
  initialValues?: AppPasswordFormValues;
  submitButtonText?: string;
  errorMessage?: string;
} & Omit<FormikConfig<AppPasswordFormValues>, "initialValues">;

export const AppPasswordForm = ({
  onSubmit,
  onClickBack,
  emailPlaceholder,
  submitButtonText = "Connect",
  errorMessage,
  ...props
}: Props) => {
  /**
   * Handles paste events on the app password input
   * Removes all whitespace from pasted text to ensure proper formatting
   */
  const handleAppPasswordPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const cleanedText = pastedText.replace(/\s+/g, "");
    document.execCommand("insertText", false, cleanedText);
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={onSubmit}
      {...props}>
      {({ isSubmitting }) => (
        <Form autoComplete="off">
          <Input
            label="Email"
            labelProps={{
              color: "gray.400",
            }}
            name="email"
            placeholder={emailPlaceholder}
            autoComplete="off"
            className="h-12 rounded-md"
          />

          <div className="mb-4 mt-6 text-sm">
            <p className="text-foreground/80 text-base">
              Enter your 16 character app password{" "}
              <span className="text-destructive text-red-600">
                without any spaces
              </span>
            </p>
            <div className="mt-3 text-gray-300">
              <span className="text-muted-foreground">
                For example if your password is:
              </span>
              <br />
              <div className="bg-input border-border mt-1 rounded-md border px-4 py-3 font-mono">
                abcd efgh ijkl mnop
              </div>
              <div className="mt-2" />
              <span className="text-muted-foreground">
                Enter as below (without spaces):
              </span>
              <br />
              <div className="bg-input border-border mt-1 rounded-md border px-4 py-3 font-mono">
                abcdefghijklmnop
              </div>
            </div>
          </div>

          <Input
            name="appPassword"
            type="password"
            placeholder="App password"
            autoComplete="new-password"
            className="h-12 rounded-md"
            onPaste={handleAppPasswordPaste}
          />

          <div className="border-border -mx-10 mt-8 border-t px-10 py-5">
            {errorMessage && (
              <Alert variant="destructive" className="mb-4">
                <CircleAlert className="h-4 w-4" />
                <AlertDescription>
                  <span className="font-semibold">Connection failed:</span>{" "}
                  {errorMessage}
                </AlertDescription>
              </Alert>
            )}
            <div className="flex items-center justify-between gap-2">
              {onClickBack && (
                <MailboxBackButton
                  onClick={onClickBack}
                  disabled={isSubmitting}
                />
              )}

              <Button disabled={isSubmitting}>
                {isSubmitting ? "Connecting..." : submitButtonText}
              </Button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};
