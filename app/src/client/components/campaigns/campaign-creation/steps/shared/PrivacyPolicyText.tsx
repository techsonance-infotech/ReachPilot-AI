import { cn } from "@/client/utils/cn";
import { HTMLAttributes } from "react";

export const PrivacyPolicyText = ({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn(
      "text-muted-foreground/70 mt-6 text-center text-xs",
      className,
    )}
    {...props}>
    By using this feature, you agree to our Terms of Service and Privacy Policy.
  </p>
);
