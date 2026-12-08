"use client";

import config from "@/config";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { AxiosError } from "axios";
import { BackButton } from "@/client/components/common/BackButton";
import {
  LinkedInRegistrationForm,
  LinkedInRegistrationFormValues,
} from "../forms/login/LinkedInRegistrationForm";
import liApiClient from "@/client/services/api/linkedinAPIClient";
import { useUser } from "@/client/hooks/useUser";
import toast from "react-hot-toast";
import { LiOtpForm, LiOtpFormValues } from "./LiOtpForm";
import { useCreateLinkedinAccount } from "@/client/api/mutations/linkedin";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { useQuery } from "@tanstack/react-query";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { LinkedinAccountType } from "@reachpilot-ai/db/src/types/knex";
import { X } from "lucide-react";
import { linkedinApi } from "@/client/api/query-keys/linkedin";

export type VerificationType = "google_authenticator" | "sms" | "email";

type User = {
  clientId: string;
  status: string;
  role: string;
  isTrial: false;
  isSubscribed: false;
  planType: string;
  callbackUrl: string;
};

export type RegisterResponse = {
  message: string;
  user: User;
};

export type loginResponse = {
  message: string;
  user: User;
  token: string;
};
interface LinkedInRegisterResponse {
  message?: string;
  details?: {
    verifyLink?: string;
    verificationType?: VerificationType;
  };
  data?: {
    _id: string;
    status?: string;
    liEmail: string;
    profileLink: string;
    name: string;
    profileImageUrl: string;
    current_workspace_id: string;
    accountType: LinkedinAccountType;
    verificationState?: {
      verifyLink?: string;
      verificationType?: "sms" | "email" | "2fa" | "unknown";
      errorType?: string;
      errorMessage?: string;
      lastAttempt?: Date;
      attempts?: number;
    };
  };
}

interface LinkedInAccountData {
  email: string;
  name: string;
  linkedin_url: string;
  reference_id: string;
  workspace_id: string;
  linkedin_account_type: LinkedinAccountType;
}

export const LinkedInRegistration = () => {
  const router = useRouter();
  const params = useSearchParams();
  const errParam = params?.get("error");

  const user = useUser();
  const { data: existingAccounts } = useQuery(linkedAccountApi.all);

  const { mutateAsync: createLinkedInAccount } = useCreateLinkedinAccount();

  const {
    data: linkedinSeatsFeatureData,
    refetch: refetchLinkedinSeatsFeatureData,
  } = useQuery(featureCheckApi.check(["linkedinSeats"]));

  const { open: openModal } = useCreditCheckModal({
    ...linkedinSeatsFeatureData,
  });

  const [registrationError, setRegistrationError] = useState<string | null>(
    null,
  );
  const [otpError, setOtpError] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [verifyLink, setVerifyLink] = useState("");
  const [verificationType, setVerificationType] = useState<VerificationType>(
    "google_authenticator",
  );
  const [isLoading, setIsLoading] = useState(false);

  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!errParam) {
      return;
    }

    setRegistrationError(errParam);
  }, [errParam]);

  const handleCloseRegistrationError = () => {
    setRegistrationError(null);
  };

  const handleCloseOtpError = () => {
    setOtpError(null);
  };

  const handleLinkedInAccountCreation = async (
    linkedinData: LinkedInRegisterResponse["data"],
    emailToCheck: string,
  ) => {
    try {
      // Check if account already exists
      const existingAccount = existingAccounts?.find(
        (account) => account.email === emailToCheck,
      );

      if (existingAccount) {
        toast.success("LinkedIn account already connected");
        return router.push("/settings/linkedin");
      }

      if (!linkedinData) {
        setRegistrationError("Failed to get LinkedIn account data");
        return;
      }

      // If account doesn't exist, create it
      const dataToSend: LinkedInAccountData & {
        linkedin_connect_used: number;
        linkedin_follow_used: number;
        linkedin_interact_used: number;
        linkedin_leadsearch_used: number;
        linkedin_message_used: number;
        usage_reset_date: string;
      } = {
        email: emailToCheck,
        name: linkedinData.name,
        linkedin_url: linkedinData.profileLink,
        linkedin_account_type: linkedinData?.accountType || "basic",
        reference_id: linkedinData._id,
        workspace_id: user?.user?.app_metadata?.current_workspace_id,
        linkedin_connect_used: 0,
        linkedin_follow_used: 0,
        linkedin_interact_used: 0,
        linkedin_leadsearch_used: 0,
        linkedin_message_used: 0,
        usage_reset_date: new Date().toISOString(),
      };

      await createLinkedInAccount(dataToSend);
      toast.success("LinkedIn account connected successfully");
      return router.push("/settings/linkedin");
    } catch (err) {
      if (err instanceof AxiosError) {
        const errorMessage =
          err.response?.data?.errors?.message ||
          err.response?.data?.error ||
          err.message ||
          "Failed to connect LinkedIn account";
        setRegistrationError(errorMessage);
      } else {
        setRegistrationError(
          "An unexpected error occurred while connecting LinkedIn account",
        );
      }
    }
  };
  const { data: linkedinUser } = useQuery({
    ...linkedinApi.getUser(
      user.user?.id,
      user.user?.app_metadata?.current_workspace_id,
    ),
    enabled: !!user.user?.id && !!user.user?.app_metadata?.current_workspace_id,
  });
  const onSubmitRegistrationForm = async (
    values: LinkedInRegistrationFormValues,
  ) => {
    const { data: linkedinSeatsFeatureData } =
      await refetchLinkedinSeatsFeatureData();

    // Check if there's an existing LinkedIn account with "Re-login" status
    const existingAccountWithRelogin = linkedinUser?.user.linkedIns?.find(
      (account) =>
        account.liEmail === values.email && account.status === "Re-login",
    );

    // Allow registration if credits are available OR if there's an existing account needing re-login
    if (!linkedinSeatsFeatureData?.allowed && !existingAccountWithRelogin) {
      openModal(linkedinSeatsFeatureData);
      return;
    }

    setRegistrationError(""); // Reset error state
    const trimmedEmail = values.email.trim();
    setEmail(trimmedEmail);

    if (!user.user?.id) {
      setRegistrationError("User not found. Please try again.");
      return;
    }

    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      // LinkedIn Registration
      // Clean up locationData to convert empty strings to undefined for optional fields
      const cleanedLocationData = {
        country: values.locationData.country,
        region: values.locationData.region?.trim() || undefined,
        city: values.locationData.city?.trim() || undefined,
        isp: values.locationData.isp?.trim() || undefined,
      };

      const liLoginPayload = {
        liEmail: values.email,
        liPassword: values.password,
        preferredLocation: cleanedLocationData,
        current_workspace_id: user?.user?.app_metadata?.current_workspace_id,
        timezone,
      };
      const linkedinRegisterResponse =
        await liApiClient.post<LinkedInRegisterResponse>(
          "v1/linkedin/login",
          liLoginPayload,
        );

      if (
        linkedinRegisterResponse?.message?.includes("successfully") &&
        linkedinRegisterResponse.data
      ) {
        await handleLinkedInAccountCreation(
          linkedinRegisterResponse.data,
          values.email,
        );
      }
    } catch (err) {
      if (
        err instanceof AxiosError &&
        err.response?.data?.details?.verifyLink
      ) {
        setVerifyLink(err.response?.data?.details?.verifyLink);

        // Set verification type based on error type
        const errorType = err.response?.data?.details?.errorType;
        setVerificationType(
          errorType === "SMS_VERIFICATION_REQUIRED"
            ? "sms"
            : errorType === "EMAIL_VERIFICATION_REQUIRED"
              ? "email"
              : "google_authenticator",
        );
        setShowOtpForm(true);
        return;
      }
      if (
        err instanceof AxiosError &&
        err.response?.data?.details?.details?.errorType ===
          "INVALID_CREDENTIALS"
      ) {
        setRegistrationError("Invalid credentials");
        return;
      }

      if (
        err instanceof AxiosError &&
        (err.response?.data?.errors || err.response?.data?.error)
      ) {
        const errorMessage =
          err.response?.data?.errors?.message || err.response?.data?.error;

        if (typeof errorMessage === "string") {
          setRegistrationError(errorMessage);
          return;
        }
      }
      setRegistrationError(
        "There is some issue with the registration. Please try again after some time, and if the issue still persists, please try again after a few hours.",
      );
    }
  };

  // Function to poll for user status
  const pollUserStatus = async () => {
    try {
      const verifyStatusResponse =
        await liApiClient.get<LinkedInRegisterResponse>(
          `v1/linkedin/${email}/status/${user?.user?.app_metadata?.current_workspace_id}`,
        );

      // Check if response has error in the body
      if (verifyStatusResponse?.data?.verificationState?.errorType) {
        const errorData = verifyStatusResponse?.data?.verificationState;
        const errorMessage =
          errorData.errorMessage ||
          "An unexpected error occurred during OTP verification";

        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }

        setIsLoading(false);
        setOtpError(errorMessage);
        return;
      }

      if (
        verifyStatusResponse.data &&
        verifyStatusResponse.data?.status === "active"
      ) {
        // Stop polling and proceed with account creation
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }

        setIsLoading(false);
        await handleLinkedInAccountCreation(verifyStatusResponse.data, email);
      } else if (
        verifyStatusResponse.data &&
        verifyStatusResponse.data?.status === "Re-login"
      ) {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setIsLoading(false);
        setOtpError("Re-login required. Please try again.");
      }
    } catch (err) {
      if (
        err instanceof AxiosError &&
        (err?.response?.data?.errors || err?.response?.data?.error)
      ) {
        const errorMessage =
          err?.response?.data?.errors?.message || err?.response?.data?.error;

        if (typeof errorMessage === "string") {
          setIsLoading(false);
          setOtpError(errorMessage);
          return;
        }
      }

      setIsLoading(false);
      setOtpError("An unexpected error occurred during OTP verification");
    }
  };

  async function onSubmitOtpForm(values: LiOtpFormValues) {
    setOtpError("");

    const payloadForOtpVerification = {
      liEmail: email,
      verifyCode: values.otp,
      verifyLink,
    };
    try {
      const linkedinRegisterResponse =
        await liApiClient.post<LinkedInRegisterResponse>(
          "v1/linkedin/verify-login",
          payloadForOtpVerification,
        );

      if (
        linkedinRegisterResponse?.data &&
        linkedinRegisterResponse?.data?.status === "verify_in_progress"
      ) {
        // Start polling every 5 seconds
        setIsLoading(true);
        pollingIntervalRef.current = setInterval(pollUserStatus, 5000);

        // Also call immediately
        await pollUserStatus();
      }
    } catch (err) {
      if (
        err instanceof AxiosError &&
        (err?.response?.data?.errors || err?.response?.data?.error)
      ) {
        const errorMessage =
          err?.response?.data?.errors?.message || err?.response?.data?.error;

        if (typeof errorMessage === "string") {
          setIsLoading(false);
          setOtpError(errorMessage);
          return;
        }
      }
      setOtpError("An unexpected error occurred during OTP verification");
    }
  }

  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const handleResendOtp = async () => {
    try {
      const resendOTPPayload = {
        liEmail: email,
        resendOtp: true,
        verifyLink,
      };
      await liApiClient.post<LinkedInRegisterResponse>(
        "v1/linkedin/verify-login",
        resendOTPPayload,
      );
      toast.success("OTP sent successfully");
    } catch (err) {
      if (err instanceof AxiosError) {
        const errorMessage =
          err.response?.data?.error || "Failed to resend OTP";
        setOtpError(errorMessage);
      } else {
        setOtpError("Failed to resend OTP");
      }
    }
  };

  if (registrationError) {
    window.scrollTo(0, 0);
  }
  return (
    <div className="mx-auto flex min-h-screen flex-1 flex-col items-center justify-center px-4 py-12">
      <div
        className={`relative flex w-full ${showOtpForm ? "max-w-lg" : "max-w-xl"} flex-col items-center justify-center gap-2`}>
        {showOtpForm && (
          <BackButton
            className="left-0 w-fit -translate-x-1/2 self-start"
            label="Back to Registration"
            onClick={() => {
              setShowOtpForm(false);
              setRegistrationError(null);
              setOtpError(null);
              setIsLoading(false);
              if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
              }
            }}
          />
        )}

        <div
          className={`text-card-foreground border-border/40 relative flex flex-col gap-3 rounded-xl border bg-gradient-to-br from-zinc-700/95 via-zinc-800/95 to-zinc-900/95 shadow-2xl shadow-black/60 backdrop-blur`}>
          {!showOtpForm && (
            <>
              <h3 className="flex flex-col space-y-1.5 p-6 pb-4 text-center text-2xl font-bold tracking-tight">
                Connect Your LinkedIn with {config.appName}
              </h3>
              {registrationError && (
                <div className="relative m-4 mt-5 rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm">
                  <button
                    onClick={handleCloseRegistrationError}
                    className="absolute right-2 top-2 rounded-full p-1 hover:bg-red-800/50">
                    <X className="h-4 w-4 text-red-400" />
                  </button>
                  <p className="pr-6 text-center text-red-400">
                    {registrationError}
                  </p>
                </div>
              )}
              <div className="space-y-4 p-6 pt-0">
                <LinkedInRegistrationForm onSubmit={onSubmitRegistrationForm} />
                <div className="text-center text-sm text-gray-300">
                  <div>
                    <strong>
                      A LinkedIn email is required for this feature.
                    </strong>
                  </div>
                  <div className="text-muted-foreground mt-3 text-center text-xs">
                    If you have&nbsp;
                    <a
                      href="https://www.linkedin.com/help/linkedin/answer/a1381088/turn-two-step-verification-on-and-off"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline">
                      2-factor authentication
                    </a>
                    &nbsp;turned on, then check if your LinkedIn app in your
                    Mobile phone is asking for confirmation. If not, wait for
                    OTP screen to show up and then you can enter the code you
                    get from SMS or via Authenticator.ˀ
                  </div>
                </div>
                <div className="mt-5"></div>
                <p className="text-muted-foreground mt-3 inline-block w-full text-center text-xs">
                  By continuing, you agree to {config.appName}&apos;s <br />
                  <Link
                    href="https://reachpilot.ai/terms-of-service"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="https://reachpilot.ai/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline underline">
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="https://reachpilot.ai/linkedin-terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline underline">
                    LinkedIn terms
                  </Link>
                </p>
              </div>
            </>
          )}

          {showOtpForm && (
            <div className="relative overflow-hidden">
              {/* Background gradient overlay */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-zinc-700/10 via-zinc-800/5 to-zinc-900/10"></div>

              {/* Main container */}
              <div className="relative flex w-full max-w-lg flex-col gap-6 rounded-xl border border-zinc-600/40 bg-gradient-to-br from-zinc-700/95 via-zinc-800/95 to-zinc-900/95 p-6 shadow-2xl backdrop-blur">
                {/* Header Section */}
                <div className="flex flex-col items-center gap-4">
                  {/* Icon with enhanced styling */}
                  <div className="relative">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-zinc-600 bg-zinc-700/50 shadow-lg">
                      {verificationType === "google_authenticator" ? (
                        <div className="relative">
                          <svg
                            className="h-8 w-8 text-blue-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                            />
                          </svg>
                          <div className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500">
                            <svg
                              className="h-2.5 w-2.5 text-white"
                              fill="currentColor"
                              viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                        </div>
                      ) : verificationType === "email" ? (
                        <div className="relative">
                          <svg
                            className="h-8 w-8 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                            />
                          </svg>
                          <div className="absolute -right-2 -top-2 rounded-lg bg-blue-500 px-1.5 py-0.5">
                            <svg
                              className="h-3 w-3 text-white"
                              fill="currentColor"
                              viewBox="0 0 20 20">
                              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                            </svg>
                          </div>
                        </div>
                      ) : (
                        <div className="relative">
                          <svg
                            className="h-8 w-8 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                            />
                          </svg>
                          <div className="absolute -right-2 -top-2 rounded-lg bg-blue-500 px-1.5 py-0.5">
                            <svg
                              className="h-3 w-3 text-white"
                              fill="currentColor"
                              viewBox="0 0 20 20">
                              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Title and subtitle */}
                  <div className="space-y-2 text-center">
                    <h2 className="text-2xl font-semibold text-white">
                      {verificationType === "google_authenticator"
                        ? "Enter Code from Authenticator App"
                        : verificationType === "email"
                          ? "Enter Code from Email"
                          : "Enter Code from SMS"}
                    </h2>
                    <p className="text-sm text-zinc-400">
                      We need to verify your identity to complete the LinkedIn
                      connection
                    </p>
                  </div>
                </div>

                {/* Error Message */}
                {otpError && (
                  <div className="relative rounded-lg border border-red-600 bg-red-950/50 p-3 text-sm">
                    <button
                      onClick={handleCloseOtpError}
                      className="absolute right-2 top-2 rounded-full p-1 hover:bg-red-800/50">
                      <X className="h-4 w-4 text-red-400" />
                    </button>
                    <p className="pr-6 text-center text-red-400">{otpError}</p>
                  </div>
                )}

                {/* OTP Form */}
                <LiOtpForm
                  initialValues={{ otp: "" }}
                  onSubmit={onSubmitOtpForm}
                  verificationType={verificationType}
                  onResendOtp={handleResendOtp}
                  isLoading={isLoading}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto mt-6 w-full max-w-xl">
        <div className="rounded-lg border border-blue-800/30 bg-blue-950/40 p-4">
          <div className="space-y-2 text-sm text-blue-200">
            <p>
              The login process may take up to a few minutes, please don't leave
              the page until it has finished loading.
            </p>
            <p>
              You may be prompted to verify the sign-in attempt during the
              process on your phone or web browser, if so please click "Yes it's
              me".
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
