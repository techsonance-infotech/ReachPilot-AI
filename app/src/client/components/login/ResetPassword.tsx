"use client";

import { useEffect, useState } from "react";
import {
  ResetPasswordForm,
  ResetPasswordFormValues,
} from "@/client/components/forms/login/ResetPasswordForm";
import log from "@/client/utils/log";
import { createSupabaseClient } from "@/client/services/supabase";
import { useRouter, useSearchParams } from "next/navigation";
import { BackButton } from "@/client/components/common/BackButton";
import { FormikHelpers } from "formik";

export const ResetPassword = () => {
  const searchParams = useSearchParams();
  const errorDescription = searchParams?.get("error_description");

  const supabase = createSupabaseClient();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (!errorDescription) {
      return;
    }

    if (errorDescription === "Email link is invalid or has expired") {
      setError(
        "The link you've clicked is invalid or expired.\nPlease create a new password reset request on the sign in page",
      );
    } else {
      setError(errorDescription);
    }
  }, [errorDescription]);

  const onSubmitResetPasswordForm = async (
    values: ResetPasswordFormValues,
    formik: FormikHelpers<ResetPasswordFormValues>,
  ) => {
    setError(null);
    setSuccess(null);

    try {
      const { error } = await supabase.auth.updateUser({
        password: values.newPassword,
      });

      if (error) {
        await log.error("Error updating password", { error });

        if (error.message === "AuthSessionMissingError") {
          setError(
            "The password reset code is missing in the URL.\nPlease create a new password reset request on the sign in page",
          );
          return;
        }

        if (error.code === "same_password") {
          setError(
            "The new password you've entered is the same as the current password.\nPlease enter a different password",
          );
          return;
        }

        if (error.code === "weak_password") {
          setError(
            "The password you've entered is too weak.\nPlease enter a stronger password",
          );
          return;
        }

        setError(
          "There was an error resetting your password.\nPlease try again or create a new password reset request on the sign in page",
        );
        return;
      }

      setSuccess(
        "Your password has been reset successfully!\nRedirecting you to the sign in page...",
      );
      await log.debug("Password reset successfully");

      formik.setValues({ newPassword: "", confirmPassword: "" });
      new Promise((resolve) => setTimeout(resolve, 3_000)).then(() => {
        router.push("/signin");
      });
    } catch (err) {
      await log.error("Error resetting password", {
        error: JSON.stringify(err),
      });
      setError(
        "There was an error resetting your password.\nPlease try again or create a new password reset request on the sign in page",
      );
    }
  };

  return (
    <div className="flex min-h-screen max-w-[25rem] justify-center">
      <div className="mt-10 flex flex-col">
        <BackButton href="/signin" label="Back to Sign In" />
        <div className="mt-16 h-fit w-full rounded-3xl border bg-black pb-6 pt-3 text-white shadow-xl">
          <div className="min-w-[30rem] overflow-hidden rounded-[30px] p-8 before:top-0 before:h-full before:w-full before:bg-[radial-gradient(#0D6CF4,#000_90%)]">
            <h2 className="mb-6 text-center text-2xl font-bold text-gray-100">
              Reset Your Password
            </h2>

            {error && (
              <div className="my-5 w-full whitespace-pre-line rounded-lg border border-red-500 p-2 text-center text-red-400">
                {error}
              </div>
            )}

            {success && (
              <div className="my-5 whitespace-pre-line rounded-lg border border-green-500 p-2 text-center text-green-400">
                {success}
              </div>
            )}

            <ResetPasswordForm
              initialValues={{ newPassword: "", confirmPassword: "" }}
              onSubmit={onSubmitResetPasswordForm}
              isDisabled={success !== null}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
