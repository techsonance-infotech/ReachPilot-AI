"use client";

import {
  LoginEmailFormValues,
  LoginEmailForm,
} from "@/client/components/forms/login/LoginEmailForm";
import { GoogleIcon } from "@/client/components/icons/GoogleIcon";
import config from "@/config";
import { createSupabaseClient } from "@/client/services/supabase";
import { getOrigin } from "@/common/utils/convert";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import log from "@/client/utils/log";
import {
  ForgotPasswordForm,
  ForgotPasswordEmailFormValues,
} from "@/client/components/forms/login/ForgotPasswordForm";
import {
  OtpForm,
  OtpFormValues,
} from "@/client/components/forms/login/OtpForm";
import { useHash } from "@/client/hooks/useHash";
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
import { LoginRedirect } from "./LoginRedirect";
import { OnboardingProvider } from "@/client/components/onboarding/OnboardingContext";

export const Login = () => {
  const params = useSearchParams();
  const errParam = params?.get("error");
  const hash = useHash();

  const supabase = createSupabaseClient();

  const [email, setEmail] = useState("");
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [showForgotPasswordForm, setShowForgotPasswordForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loginSuccessful, setLoginSuccessful] = useState(false);

  useEffect(() => {
    if (!errParam) {
      return;
    }

    setError(errParam);
  }, [errParam]);

  useEffect(() => {
    if (!errParam && hash.hasInHash("error_description")) {
      setError("Invalid or expired confirmation link. Please sign in again");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash.hashSet]);

  const redirectURL = getOrigin() + "/api/auth/callback";

  async function onClickResetPassword() {
    setShowForgotPasswordForm(true);
    setError(null);
    setSuccess(null);
  }

  async function onSubmitForgotPasswordEmailForm(
    values: ForgotPasswordEmailFormValues,
  ) {
    const trimmedEmail = values.email.trim();
    setError(null);
    setSuccess(null);

    await log.debug("Resetting password", { email: trimmedEmail });

    const { data, error } = await supabase.auth.resetPasswordForEmail(
      trimmedEmail,
      {
        redirectTo: getOrigin() + "/reset-password",
      },
    );

    if (error) {
      await log.error("Error resetting password", { error });
      setError(
        "There's been an error in sending you the password reset email. Please try again",
      );
      return;
    }

    await log.debug("Password reset email sent", { data });
    setSuccess(
      "The password reset email has been sent to your email address.\nPlease check your email and follow the link to reset your password",
    );
  }

  const signInWithGoogle = async () => {
    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectURL,
      },
    });
  };

  const signInWithAzure = async () => {
    return supabase.auth.signInWithOAuth({
      provider: "azure",
      options: {
        scopes: "email",
        redirectTo: redirectURL,
      },
    });
  };

  const onSubmitEmailForm = async (values: LoginEmailFormValues) => {
    setError("");
    const trimmedEmail = values.email.trim();
    setEmail(trimmedEmail);

    try {
      await log.debug("Signing in with password", {
        email: trimmedEmail,
      });
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: values.password,
      });

      await log.debug("Signed in with password", {
        data,
        error,
      });

      if (error) {
        if (
          error.code === "invalid_credentials" ||
          error.message === "Invalid login credentials"
        ) {
          await log.debug("Incorrect email or password", {
            error,
          });
          setError("Incorrect email or password");
          return;
        }

        if (error.message === "Email not confirmed") {
          await log.debug("Email not confirmed for user", {
            error,
            email: trimmedEmail,
          });
          const { error: otpError } = await supabase.auth.signInWithOtp({
            email: trimmedEmail,
          });
          if (otpError) {
            await log.error("Error sending OTP", {
              error: otpError,
            });
            setError(
              "We couldn't send you the OTP. Please try again and make sure that cookies are enabled in your browser",
            );
            return;
          }
          setShowOtpForm(true);
          return;
        }

        await log.debug("Error logging in", {
          error,
        });
        setError(
          "We couldn't log you in. Please try again and make sure that cookies are enabled in your browser",
        );
        return;
      }

      setLoginSuccessful(true);
    } catch (err) {
      await log.error("Error logging in", { error: JSON.stringify(err) });

      setError(
        "We couldn't log you in. Please try again and make sure that cookies are enabled in your browser",
      );
    }
  };

  async function onSubmitOtpForm(values: OtpFormValues) {
    setError("");

    try {
      log.debug("Verifying OTP", {
        otp: values.otp,
      });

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
        setError("Invalid or expired verification code. Please try again.");
        return;
      }

      setLoginSuccessful(true);
    } catch (err) {
      log.error("Error during OTP verification", {
        error: JSON.stringify(err),
      });

      setError("An error occurred during verification. Please try again.");
    }
  }

  // If login was successful, show the redirect component to handle onboarding check
  if (loginSuccessful) {
    return (
      <OnboardingProvider>
        <LoginRedirect />
      </OnboardingProvider>
    );
  }

  return (
    <div className="flex min-h-screen w-full max-w-md items-center justify-center">
      <div className="w-full space-y-6">
        {(showForgotPasswordForm || showOtpForm) && (
          <Button
            variant="ghost"
            className="mb-4 flex items-center gap-2"
            onClick={() => {
              setShowForgotPasswordForm(false);
              setShowOtpForm(false);
              setError(null);
              setSuccess(null);
            }}>
            <ArrowLeft className="h-4 w-4" /> Back to Sign In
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
              {showForgotPasswordForm
                ? "Reset your password"
                : showOtpForm
                  ? "Confirm your email address"
                  : "Sign into ReachPilot-AI"}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Business Email Requirement Notice */}
            {!showForgotPasswordForm && !showOtpForm && (
              <Alert className="border-blue-500/50 bg-blue-500/10 text-blue-400">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-sm font-medium">
                  <strong>Business Email Required:</strong> Only business emails
                  are allowed for sign in. Free email providers (Gmail, Yahoo,
                  Hotmail, etc.) are not permitted.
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

            {success && (
              <Alert
                variant="default"
                className="border-blue-600/30 bg-blue-600/10 text-blue-600">
                <AlertDescription className="whitespace-pre-wrap">
                  {success}
                </AlertDescription>
              </Alert>
            )}

            {!showForgotPasswordForm && !showOtpForm && (
              <>
                {/* OAuth Buttons - Moved to top */}
                <div className="space-y-3">
                  <Button
                    onClick={signInWithGoogle}
                    variant="outline"
                    className="w-full border-none bg-[#4285F4] py-3 text-white shadow-md hover:bg-[#4285F4]/90">
                    <div className="mr-3 rounded-full bg-white p-1">
                      <GoogleIcon className="h-5 w-5" />
                    </div>
                    Sign In With Google (Business email)
                  </Button>

                  <Button
                    onClick={signInWithAzure}
                    variant="outline"
                    className="w-full border-none bg-[#0078D4] py-3 text-white shadow-md hover:bg-[#0078D4]/90">
                    <div className="mr-3 rounded-full bg-white p-1">
                      <Office365Icon className="h-5 w-5" />
                    </div>
                    Sign In With Microsoft (Business email)
                  </Button>
                </div>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="border-border/50 w-full border-t"></span>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="text-muted-foreground bg-transparent px-2">
                      Or continue with email
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <LoginEmailForm
                    initialValues={{ email: "", password: "" }}
                    onSubmit={onSubmitEmailForm}
                    onClickResetPassword={onClickResetPassword}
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
                  No account?{" "}
                  <Link
                    href="/register"
                    className="text-primary hover:underline">
                    Register
                  </Link>
                </div>
              </>
            )}

            {showForgotPasswordForm && (
              <div className="space-y-4">
                <p className="text-muted-foreground text-center text-sm">
                  Enter your email address below and we'll email you a password
                  reset link
                </p>

                <ForgotPasswordForm
                  initialValues={{ email: "" }}
                  onSubmit={onSubmitForgotPasswordEmailForm}
                />
              </div>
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
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
