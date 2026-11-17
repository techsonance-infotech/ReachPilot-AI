"use client";

import { Label } from "@/client/components/ui/label";
import { cn } from "@/client/utils/cn";
import { FastField, Field, FieldProps } from "formik";
import { ReactNode } from "react";
import { RequiredIndicator } from "./RequiredIndicator";

type Props = {
  name: string;
  label?: string;
  subLabel?: string | ReactNode;
  icon?: ReactNode;
  errorMessage?: string;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
  fast?: boolean;
  className?: string;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = ({
  name,
  label,
  subLabel,
  icon,
  errorMessage,
  containerProps,
  fast,
  className,
  required,
  ...props
}: Props) => {
  const children = ({ field, meta }: FieldProps) => {
    const showError = !!(
      meta.touched &&
      (errorMessage !== undefined || meta.error)
    );

    return (
      <div
        className={cn("space-y-2", containerProps?.className)}
        {...containerProps}>
        {label && (
          <Label htmlFor={props.id ?? name}>
            {label}
            {required && <RequiredIndicator />}
          </Label>
        )}

        <div className="relative mt-3">
          {icon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-300">
              {icon}
            </div>
          )}

          <textarea
            id={props.id ?? name}
            className={cn(
              "border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
              icon && "pl-10",
              showError && "border-red-500 focus-visible:ring-red-500",
              className,
            )}
            {...field}
            {...props}
          />
        </div>

        {subLabel && <div className="text-sm text-gray-400">{subLabel}</div>}

        {showError && (
          <p className="text-sm font-medium text-red-200">
            {errorMessage ?? meta.error}
          </p>
        )}
      </div>
    );
  };

  if (fast) {
    return <FastField name={name}>{children}</FastField>;
  }

  return <Field name={name}>{children}</Field>;
};
