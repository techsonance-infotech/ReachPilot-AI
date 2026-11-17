import { cn } from "@/client/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import { ComponentProps } from "react";

export const Text = ({
  className,
  asChild,
  ...props
}: ComponentProps<"p"> & { asChild?: boolean }) => {
  const Component = asChild ? Slot : "p";

  return <Component className={cn("inline", className)} {...props} />;
};
