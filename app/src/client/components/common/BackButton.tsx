"use client";

import { Button, ButtonProps } from "@/client/components/ui/button";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

export type BackButtonProps = {
  href?: string;
  label?: string;
  customClick?: () => void;
  iconType?: "arrow" | "chevron"; // Use specific icon options
} & ButtonProps;

/**
 * If the href is provided, it will use the link
 * Otherwise, it will just do `browser.back`
 */
export function BackButton({
  href,
  label,
  customClick,
  iconType = "arrow",
  ...props
}: BackButtonProps) {
  const router = useRouter();

  return href ? (
    <Link href={href}>
      <Button {...props}>
        <ArrowLeftIcon className="size-4" />
        {label || "Back"}
      </Button>
    </Link>
  ) : (
    <Button
      variant={props.variant || `outline`}
      onClick={() => {
        if (customClick) {
          customClick();
        } else {
          router.back();
        }
      }}
      className={`${props.className} border-zinc h-auto border-zinc-800 bg-black px-4 py-[9px] text-sm font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white`}
      {...props}>
      {iconType === "chevron" ? (
        <ChevronLeft className="h-4 w-4" />
      ) : (
        <ArrowLeftIcon className="h-4 w-4" />
      )}
      {label || "Back"}
    </Button>
  );
}
