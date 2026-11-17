"use client";

import { Badge } from "@/client/components/ui/badge";
import { Check, X } from "lucide-react";
import { useFormikContext } from "formik";
import get from "lodash/get";
import { cn } from "@/client/utils/cn";

export type MultiSelectBadgeProps = {
  name: string;
  labels: string[];
  label?: string;
  disabled?: boolean;
  showAllNoneToggle?: boolean;
  /** Format to store the values (default is "object") */
  format?: "object" | "array";
  /** Property name inside each object if format=object (default is the same as name) */
  objectField?: string;
  errorMessage?: string;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
};

export function MultiSelectBadge({
  name,
  labels,
  label,
  disabled = false,
  showAllNoneToggle = true,
  format = "object",
  objectField,
  errorMessage,
  containerProps,
}: MultiSelectBadgeProps) {
  const { values, setFieldValue, errors, touched, setFieldTouched } =
    useFormikContext();
  const fieldToUse = objectField || name;

  // Get error message from Formik or from props
  const fieldError = get(errors, name);
  const isTouched = get(touched, name);
  const showError = isTouched && (errorMessage !== undefined || !!fieldError);
  const displayError = errorMessage || fieldError;

  // Get the current values from Formik based on the format
  const currentSelections = labels.map((_, index) => {
    if (format === "object") {
      const fieldName = `${name}.${index}.${fieldToUse}`;
      return get(values, fieldName, false);
    } else {
      // Format is array
      const fieldName = `${name}.${index}`;
      return get(values, fieldName, false);
    }
  });

  // Handle toggling a single badge
  const handleToggle = (index: number) => {
    if (disabled) {
      return;
    }

    if (!isTouched) {
      setFieldTouched(name, true);
    }

    if (format === "object") {
      const fieldName = `${name}.${index}.${fieldToUse}`;
      setFieldValue(fieldName, !currentSelections[index]);
    } else {
      // Format is array
      const fieldName = `${name}.${index}`;
      setFieldValue(fieldName, !currentSelections[index]);
    }
  };

  // Handle toggling all badges at once
  const handleToggleAll = () => {
    if (disabled) {
      return;
    }

    if (!isTouched) {
      setFieldTouched(name, true);
    }

    const allSelected = currentSelections.every((value) => value);
    const newValue = !allSelected;

    if (format === "object") {
      // For object arrays, update each object individually
      labels.forEach((_, index) => {
        const fieldName = `${name}.${index}.${fieldToUse}`;
        setFieldValue(fieldName, newValue);
      });
    } else {
      // For array format, create a new array filled with the same value
      const newArray = Array(labels.length).fill(newValue);
      // Set the entire field at once
      setFieldValue(name, newArray);
    }
  };

  return (
    <div
      className={cn("space-y-2", containerProps?.className)}
      {...containerProps}>
      {label && (
        <div className="mb-3 block text-sm font-medium text-zinc-300">
          {label}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {labels.map((labelText, index) => (
          <Badge
            key={index}
            variant="outline"
            className={cn("cursor-pointer border transition-all duration-200", {
              "opacity-60": disabled,
              "pointer-events-none": disabled,
              "border-emerald-500/60 bg-emerald-950/30 text-emerald-300 shadow-sm shadow-emerald-900/30":
                currentSelections[index],
              "border-zinc-700/60 bg-zinc-800/60 text-zinc-400 hover:border-zinc-600":
                !currentSelections[index],
              "border-red-500": showError,
            })}
            onClick={() => handleToggle(index)}>
            {currentSelections[index] ? (
              <Check className="mr-1 h-3 w-3" />
            ) : (
              <X className="mr-1 h-3 w-3" />
            )}
            {labelText}
          </Badge>
        ))}

        {showAllNoneToggle && labels.length > 1 && (
          <Badge
            variant="outline"
            className={cn(
              "cursor-pointer border border-zinc-700/60 bg-zinc-800/60 text-zinc-400 transition-all duration-200 hover:border-zinc-600",
              {
                "opacity-60": disabled,
                "pointer-events-none": disabled,
                "border-red-500": showError,
              },
            )}
            onClick={handleToggleAll}>
            {currentSelections.every((value) => value) ? (
              <>
                <X className="mr-1 h-3 w-3" />
                None
              </>
            ) : (
              <>
                <Check className="mr-1 h-3 w-3" />
                All
              </>
            )}
          </Badge>
        )}
      </div>

      {showError && <p className="text-sm text-red-500">{displayError}</p>}
    </div>
  );
}
