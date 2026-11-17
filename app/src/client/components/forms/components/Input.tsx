"use client";

import { RequiredIndicator } from "@/client/components/forms/components/RequiredIndicator";
import { Label } from "@/client/components/ui/label";
import { cn } from "@/client/utils/cn";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import { FastField, Field, FieldProps } from "formik";
import { HTMLInputTypeAttribute, ReactNode, useState } from "react";
import {
  Input as CustomInput,
  InputProps as CustomInputProps,
} from "@/client/components/ui/input";

export type InputProps = {
  name: string;
  label?: string | ReactNode;
  subLabel?: string;
  icon?: ReactNode;
  errorMessage?: string;
  labelProps?: React.LabelHTMLAttributes<HTMLLabelElement>;
  fast?: boolean;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
  required?: boolean;
  hideErrors?: boolean;
  className?: string;
} & CustomInputProps;

export const Input = ({
  name,
  label,
  subLabel,
  icon,
  errorMessage,
  labelProps,
  fast,
  containerProps,
  required,
  hideErrors,
  className,
  ...props
}: InputProps) => {
  const [inputType, setInputType] = useState<HTMLInputTypeAttribute>(
    props.type ?? "text",
  );

  const children = ({ field, meta }: FieldProps) => {
    const showError =
      !hideErrors &&
      meta.touched &&
      (errorMessage !== undefined || !!meta.error);

    return (
      <div
        className={cn("space-y-2", containerProps?.className)}
        {...containerProps}>
        {label && (
          <div className="flex items-baseline">
            <Label htmlFor={props.id ?? name} {...labelProps}>
              {label}
              {required && <RequiredIndicator />}
            </Label>
          </div>
        )}

        {subLabel && (
          <p className="text-muted-foreground text-sm">{subLabel}</p>
        )}

        <div className="relative">
          {icon && (
            <div className="text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              {icon}
            </div>
          )}

          <CustomInput
            {...field}
            {...props}
            id={props.id ?? name}
            type={inputType}
            className={cn(
              "bg-background text-foreground border-input",
              icon && "pl-10",
              showError && "border-red-600 focus-visible:ring-red-600",
              className,
            )}
            style={{
              backgroundColor: "rgb(24, 24, 27)",
              color: "rgb(245, 245, 245)",
              ...(!showError
                ? { borderColor: "rgba(255, 255, 255, 0.15)" }
                : {}),
              borderWidth: "1px",
              ...props.style,
            }}
          />

          {props.type === "password" && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {inputType === "password" ? (
                <EyeIcon
                  className="text-muted-foreground hover:text-foreground size-5 cursor-pointer"
                  onClick={() => {
                    setInputType("text");
                  }}
                />
              ) : (
                <EyeSlashIcon
                  className="text-muted-foreground hover:text-foreground size-5 cursor-pointer"
                  onClick={() => {
                    setInputType("password");
                  }}
                />
              )}
            </div>
          )}
        </div>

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
