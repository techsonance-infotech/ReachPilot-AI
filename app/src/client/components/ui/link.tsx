import { cn } from "@/client/utils/cn";
import NextLink from "next/link";
import { ComponentProps } from "react";

export const Link = ({
  className,
  ...props
}: ComponentProps<typeof NextLink>) => {
  return (
    <NextLink
      className={cn("text-blue-400 hover:underline", className)}
      {...props}
    />
  );
};
