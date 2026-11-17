"use client";

import { Button } from "../ui/button";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useState, useRef, useEffect } from "react";

const formValues = z.object({
  otp: z
    .string()
    .min(1, "Please enter a valid 6-digit OTP")
    .regex(/^\d{6}$/, "Please enter a valid 6-digit OTP")
    .length(6, "Please enter a valid 6-digit OTP"),
});

export type LiOtpFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = FormikConfig<LiOtpFormValues> & {
  verificationType?: "google_authenticator" | "sms" | "email";
  onResendOtp?: () => Promise<void>;
  isLoading?: boolean;
};

export function LiOtpForm({
  verificationType = "google_authenticator",
  onResendOtp,
  isLoading = false,
  ...props
}: Props) {
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on mount
  useEffect(() => {
    if (otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, []);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: string) => void,
  ) => {
    const value = e.target.value;

    // Only allow digits
    if (!/^\d*$/.test(value)) {
      return;
    }

    // Limit to 6 digits
    if (value.length > 6) {
      return;
    }

    setFieldValue("otp", value);
  };

  const handleResendClick = async () => {
    if (!onResendOtp || resendCountdown > 0) {
      return;
    }

    setIsResending(true);
    try {
      await onResendOtp();
      setResendCountdown(30); // 30 second countdown
    } finally {
      setIsResending(false);
    }
  };

  const getInstructions = () => {
    switch (verificationType) {
      case "google_authenticator":
        return "Open your authenticator app (like Google Authenticator or Microsoft Authenticator) and enter the 6-digit code displayed for LinkedIn.";

      case "sms":
        return "LinkedIn has just sent a 6-digit code to your phone. Please check your text messages and enter that code here.";

      case "email":
        return "LinkedIn has just sent a 6-digit code to your email. Please check your inbox and enter the code. (Be sure to check your spam folder too!)";

      default:
        // This is a much safer default, guiding the user to the most likely places.
        return "Please find the 6-digit verification code from LinkedIn. It may have been sent to your email, phone (via text), or your authenticator app.";
    }
  };

  return (
    <Formik validationSchema={validationSchema} {...props}>
      {({ isSubmitting, setFieldValue, values, errors, touched }) => (
        <Form className="space-y-6">
          {/* Instructions */}
          <div className="rounded-lg bg-zinc-700/30 p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/50">
                  <svg
                    className="h-4 w-4 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-sm font-semibold text-white">
                  Where to find your code:
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {getInstructions()}
                </p>
              </div>
            </div>
          </div>

          {/* Single OTP Input Field */}
          <div className="space-y-2">
            <input
              ref={otpInputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={values.otp}
              onChange={(e) => handleInputChange(e, setFieldValue)}
              disabled={isSubmitting || isLoading}
              placeholder="Enter 6-digit code"
              className="h-16 w-full rounded-xl border border-zinc-700 bg-zinc-800/50 text-center text-2xl font-semibold text-white transition-all duration-200 placeholder:text-zinc-500 hover:border-zinc-600 focus:outline-none focus:ring-2 focus:ring-green-800 disabled:cursor-not-allowed disabled:opacity-50"
            />

            {/* Error Message */}
            {errors.otp && touched.otp && (
              <p className="text-center text-sm text-red-400">{errors.otp}</p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full rounded-xl px-6 py-4 text-base font-medium text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={values.otp.length !== 6 || isSubmitting || isLoading}>
            <div className="flex items-center justify-center gap-2">
              {isSubmitting || isLoading ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  <span>Verifying...</span>
                </>
              ) : (
                "Verify OTP"
              )}
            </div>
          </Button>

          {/* Resend OTP - Only for SMS verification */}
          {verificationType === "sms" && onResendOtp && (
            <div className="text-center">
              <p className="mb-2 text-sm text-zinc-400">
                Didn't receive the code?
              </p>
              <button
                type="button"
                onClick={handleResendClick}
                disabled={
                  isResending ||
                  isSubmitting ||
                  isLoading ||
                  resendCountdown > 0
                }
                className="text-sm text-green-400 transition-colors duration-200 hover:text-green-300 disabled:opacity-50">
                {isResending ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-400 border-r-transparent" />
                    Resending...
                  </span>
                ) : resendCountdown > 0 ? (
                  `Resend in ${resendCountdown}s`
                ) : (
                  "Resend code"
                )}
              </button>
            </div>
          )}
        </Form>
      )}
    </Formik>
  );
}
