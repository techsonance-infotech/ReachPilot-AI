"use client";

import { ArrowLeft } from "lucide-react";
import { Button, ButtonProps } from "../ui/button";
import { cn } from "@/client/utils/cn";
import { useRouter } from "next/navigation";
import { useControls } from "react-decision-tree-flow";

interface MailboxBackButtonProps extends ButtonProps {
  provider?: "google" | "outlook" | "any";
}

export const MailboxBackButton = ({
  className,
  provider = "google",
  ...props
}: MailboxBackButtonProps) => {
  const router = useRouter();
  const { step, back } = useControls();

  const handleGoBack = () => {
    if (
      (provider === "google" && step === "setupStep") ||
      (provider === "outlook" && step === "authMethodStep") ||
      (provider === "any" && step === "imapStep")
    ) {
      return router.back();
    }

    if (step) {
      return back();
    }

    router.push("/mailboxes");
  };

  return (
    <Button
      type="button"
      variant="outline"
      className={cn("!px-4", className)}
      onClick={handleGoBack}
      {...props}>
      <ArrowLeft /> Back
    </Button>
  );
};
