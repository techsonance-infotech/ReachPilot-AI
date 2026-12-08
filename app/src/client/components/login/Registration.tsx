"use client";

import {
  RegistrationFormValues,
  RegistrationForm,
} from "@/client/components/forms/login/RegistrationForm";
import { GoogleIcon } from "@/client/components/icons/GoogleIcon";
import config from "@/config";
import { createSupabaseClient } from "@/client/services/supabase";
import { getOrigin } from "@/common/utils/convert";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import log from "@/client/utils/log";
import {
  OtpForm,
  OtpFormValues,
} from "@/client/components/forms/login/OtpForm";
import { AxiosError } from "axios";
import apiClient from "@/client/services/api";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { ArrowLeft, Info } from "lucide-react";
import { Office365Icon } from "@/client/components/icons/Office365Icon";

export const Registration = () => {
  const router = useRouter();
  const params = useSearchParams();
  const errParam = params?.get("error");

  const supabase = createSupabaseClient();

  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [isOtpSubmitting, setIsOtpSubmitting] = useState(false);

  useEffect(() => {
    if (!errParam) {
      return;
    }

    setError(errParam);
  }, [errParam]);

  const redirectURL = getOrigin() + "/api/auth/callback";

  const signUpWithGoogle = async () => {
    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectURL,
      },
    });
  };

  const signUpWithAzure = async () => {
    return supabase.auth.signInWithOAuth({
      provider: "azure",
      options: {
        scopes: "email",
        redirectTo: redirectURL,
      },
    });
  };

  const onSubmitRegistrationForm = async (values: RegistrationFormValues) => {
    setError("");
    const trimmedEmail = values.email.trim();
    setEmail(trimmedEmail);

    try {
      await apiClient.post("/auth/verify-email", { email: trimmedEmail });
      log.debug("Registering new user", {
        email: trimmedEmail,
      });

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: values.password,
      });

      log.debug("User registered", {
        data,
        error,
      });

      if (error) {
        log.error("Error registering user", {
          error,
        });
        if (error.code === "user_already_exists") {
          setError(
            "A user with this email already exists.\nPlease sign in or use a different email.",
          );
          return;
        }
        if (error.code === "unexpected_failure") {
          setError("You can't login with this email. Contact help@reachpilot.ai");
          return;
        }
        setError(
          "We couldn't register your account.\nPlease try again and make sure that cookies are enabled in your browser",
        );
        return;
      }

      setShowOtpForm(true);
    } catch (error) {
      if (
        error instanceof AxiosError &&
        (error.response?.data?.message?.toLowerCase().includes("invalid") ||
          error.response?.data?.message?.toLowerCase().includes("allowed"))
      ) {
        setError(error.response?.data?.message);
        return;
      }
      log.error("Error registering user", { error: JSON.stringify(error) });

      setError(
        "We couldn't register your account. Please try again and make sure that cookies are enabled in your browser",
      );
    }
  };
  async function onSubmitOtpForm(values: OtpFormValues) {
    setError("");

    try {
      log.debug("Verifying OTP", {
        otp: values.otp,
      });
      setIsOtpSubmitting(true);
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: values.otp,
        type: "email",
      });

      log.debug("OTP verification result", {
        data,
        error,
      });

      if (error) {
        log.error("Error verifying OTP", {
          error,
        });
        setIsOtpSubmitting(false);
        setError("Invalid or expired verification code. Please try again.");
        return;
      }

      // Setup Stripe customer and 14-day trial immediately after OTP verification
      try {
        log.debug("Setting up Stripe customer after signup OTP verification");
        const response = await fetch("/api/auth/setup-trial", {
          method: "POST",
        });

        if (!response.ok) {
          // Log the error but don't block signup
          log.warn("Failed to setup Stripe trial during signup", {
            status: response.status,
          });
        } else {
          log.debug("Successfully setup Stripe trial after signup OTP");
        }
      } catch (setupError) {
        // Log but don't block signup - trial will be setup later if needed
        log.warn("Error calling trial setup after signup", {
          error: JSON.stringify(setupError),
        });
      }

      router.push("/mailboxes");
    } catch (err) {
      log.error("Error during OTP verification", {
        error: JSON.stringify(err),
      });

      setError("An error occurred during verification. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen w-full max-w-md items-center justify-center">
      <div className="w-full space-y-6">
        {showOtpForm && (
          <Button
            variant="ghost"
            className="mb-4 flex items-center gap-2"
            onClick={() => {
              setShowOtpForm(false);
              setError(null);
            }}>
            <ArrowLeft className="h-4 w-4" /> Back to Registration
          </Button>
        )}

        <Card className="border-border/40 bg-gradient-to-br from-zinc-700/95 via-zinc-800/95 to-zinc-900/95 shadow-2xl shadow-black/60 backdrop-blur">
          <CardHeader className="pb-4">
            <div className="mb-2 flex justify-center">
              <Image
                src="/logo.png"
                alt={config.appName || "ReachPilot-AI"}
                width={200}
                height={40}
                className="h-auto w-[200px] object-contain"
                priority
              />
            </div>
            <CardTitle className="text-center text-2xl font-bold">
              {showOtpForm
                ? "Confirm your email address"
                : "Register to ReachPilot-AI 🚀"}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Business Email Requirement Notice */}
            {!showOtpForm && (
              <Alert className="border-blue-500/50 bg-blue-500/10 text-blue-400">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-sm font-medium">
                  <strong>Business Email Required to prevent fraud.</strong>{" "}
                  Free emails like Gmail, Yahoo, etc., are not permitted.
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert
                variant="destructive"
                className="flex items-center gap-2 border-red-400 bg-red-500/20 p-4">
                <div className="rounded-full bg-red-100 p-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-red-600"
                    viewBox="0 0 20 20"
                    fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <AlertDescription className="text-base font-semibold text-red-100">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {!showOtpForm && (
              <>
                {/* OAuth Buttons - Moved to top */}
                <div className="space-y-3">
                  <Button
                    onClick={signUpWithGoogle}
                    variant="outline"
                    className="w-full border-none bg-[#4285F4] py-3 text-white shadow-md hover:bg-[#4285F4]/90">
                    <div className="mr-3 rounded-full bg-white p-1">
                      <GoogleIcon className="h-5 w-5" />
                    </div>
                    Sign Up With Google (Business email)
                  </Button>

                  <Button
                    onClick={signUpWithAzure}
                    variant="outline"
                    className="w-full border-none bg-[#0078D4] py-3 text-white shadow-md hover:bg-[#0078D4]/90">
                    <div className="mr-3 rounded-full bg-white p-1">
                      <Office365Icon className="h-5 w-5" />
                    </div>
                    Sign Up With Microsoft (Business email)
                  </Button>
                </div>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="border-border/50 w-full border-t"></span>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="text-muted-foreground px-2">
                      Or continue with email
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <RegistrationForm
                    initialValues={{
                      email: "",
                      password: "",
                      confirmPassword: "",
                    }}
                    onSubmit={onSubmitRegistrationForm}
                  />
                </div>

                <div className="text-muted-foreground pt-2 text-center text-xs">
                  By continuing, you agree to {config.appName}'s{" "}
                  <Link
                    href="https://reachpilot.ai/terms-of-service"
                    className="hover:text-primary underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="https://reachpilot.ai/privacy-policy"
                    className="hover:text-primary underline">
                    Privacy Policy
                  </Link>
                </div>

                <div className="pt-2 text-center text-base">
                  Already have an account?{" "}
                  <Link href="/signin" className="text-primary hover:underline">
                    Sign in
                  </Link>
                </div>
              </>
            )}

            {showOtpForm && (
              <div className="space-y-4">
                <p className="text-muted-foreground text-center text-sm">
                  We've sent you a confirmation email.
                  <br />
                  Please enter the OTP below or click the link in the email to
                  confirm your email
                </p>

                <OtpForm
                  initialValues={{ otp: "" }}
                  onSubmit={onSubmitOtpForm}
                  isOtpSubmitting={isOtpSubmitting}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
