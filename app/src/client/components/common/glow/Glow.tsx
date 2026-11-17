"use client";

import { cn } from "@/client/utils/cn";
import React, { ComponentProps } from "react";

interface GlowProps extends ComponentProps<"div"> {}

export const Glow = ({ className, ...props }: GlowProps) => {
  return (
    <div
      className={cn(
        "relative",
        "before:absolute before:left-1/2 before:top-1/2 before:-z-[1] before:h-[500px] before:w-[500px] before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:opacity-50 before:blur-[140px] before:content-['']",
        className,
      )}
      {...props}
    />
  );
};
