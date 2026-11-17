import { Button } from "@/client/components/ui/button";
import { Checkbox } from "@/client/components/ui/checkbox";
import { Input } from "@/client/components/ui/input";
import { cn } from "@/client/utils/cn";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import { FastField, Field, FieldProps, FieldInputProps } from "formik";
import { useEffect, useRef, useState } from "react";
import { SelectOption } from "@/client/components/forms/components/Select";
import * as Portal from "@radix-ui/react-portal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/client/components/ui/dialog";

export type MultiSelectProps = {
  name: string;
  label?: string;
  options: SelectOption[];
  fast?: boolean;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
  required?: boolean;
  hideErrors?: boolean;
  allowCustomOptions?: boolean;
  disabled?: boolean;
  isAllUnique?: boolean;
  modifiable?: boolean;
  deletable?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

export const MultiSelect = ({
  name,
  label,
  options: defaultOptions,
  fast,
  containerProps,
  required,
  hideErrors,
  allowCustomOptions = false,
  disabled = false,
  isAllUnique = false,
  modifiable = false,
  deletable = false,
  ...props
}: MultiSelectProps) => {
  const [activePopup, setActivePopup] = useState<string | null>(null);
  const [customOptions, setCustomOptions] = useState<SelectOption[]>([]);
  const [options, setOptions] = useState<SelectOption[]>(defaultOptions);
  const [inputValue, setInputValue] = useState("");
  const [updatingOptionValue, setUpdatingOptionValue] = useState<string | null>(
    null,
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [optionToDelete, setOptionToDelete] = useState<SelectOption | null>(
    null,
  );
  const [deleteValues, setDeleteValues] = useState<string[]>([]);
  const [deleteField, setDeleteField] = useState<FieldInputProps<
    string[]
  > | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const allOptions = [...options, ...customOptions];
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        activePopup &&
        e.target instanceof Element &&
        !e.target.closest(".dropdown-trigger") &&
        !e.target.closest(".dropdown-content")
      ) {
        setActivePopup(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activePopup]);

  const handleDelete = () => {
    if (optionToDelete && deleteField) {
      deleteField.onChange({
        target: {
          name,
          value: deleteValues.filter((v) => v !== optionToDelete.value),
        },
      });

      setCustomOptions(
        customOptions.filter((opt) => opt.value !== optionToDelete.value),
      );
      setIsDeleteDialogOpen(false);
      setOptionToDelete(null);
      setDeleteValues([]);
      setDeleteField(null);
    }
  };
  useEffect(() => {
    if (activePopup === name && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropdownHeight = 200; // Estimate or measure it later
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;

      const shouldShowAbove =
        spaceBelow < dropdownHeight && spaceAbove > dropdownHeight;

      setDropdownPosition({
        top: shouldShowAbove ? rect.top - dropdownHeight - 8 : rect.bottom + 8,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [activePopup, name]);

  const children = ({ field, meta }: FieldProps) => {
    const values = (field.value ?? []) as string[];
    const showError = !hideErrors && meta.touched && !!meta.error;

    return (
      <div
        className={cn("space-y-2", containerProps?.className)}
        {...containerProps}>
        {label && (
          <label className="text-sm font-medium text-zinc-400">
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
          </label>
        )}

        <div className="relative" ref={triggerRef} {...props}>
          <Button
            variant="outline"
            onClick={() => setActivePopup(activePopup === name ? null : name)}
            className="dropdown-trigger w-full justify-between border-zinc-700 bg-zinc-900 font-normal"
            type="button"
            disabled={disabled}>
            {values.length ? `${values.length} selected` : "Select options"}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>

          {activePopup === name && triggerRef.current && (
            <Portal.Root>
              <div
                className="dropdown-content fixed z-50 mt-2 rounded-md border border-zinc-700 bg-zinc-900"
                style={{
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  width: dropdownPosition.width,
                }}>
                <div className="flex flex-col">
                  <div className="max-h-[250px] overflow-y-auto p-4">
                    <div className="space-y-4">
                      {allowCustomOptions && (
                        <div>
                          <Input
                            placeholder="Add custom option..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && e.currentTarget.value) {
                                const newValue = e.currentTarget.value;

                                if (updatingOptionValue) {
                                  if (
                                    defaultOptions.some(
                                      (opt) =>
                                        opt.value === updatingOptionValue,
                                    )
                                  ) {
                                    setOptions(
                                      options.map((opt) =>
                                        opt.value === updatingOptionValue
                                          ? {
                                              ...opt,
                                              label: newValue,
                                              value: newValue,
                                            }
                                          : opt,
                                      ),
                                    );
                                  } else {
                                    setCustomOptions(
                                      customOptions.map((opt) =>
                                        opt.value === updatingOptionValue
                                          ? {
                                              ...opt,
                                              label: newValue,
                                              value: newValue,
                                            }
                                          : opt,
                                      ),
                                    );
                                  }
                                  if (values.includes(updatingOptionValue)) {
                                    field.onChange({
                                      target: {
                                        name,
                                        value: values.map((v) =>
                                          v === updatingOptionValue
                                            ? newValue
                                            : v,
                                        ),
                                      },
                                    });
                                  }
                                  setInputValue("");
                                  setUpdatingOptionValue(null);
                                } else {
                                  const newOption = {
                                    value: newValue,
                                    label: newValue,
                                  };

                                  if (isAllUnique) {
                                    const isDuplicate = allOptions.some(
                                      (option) =>
                                        option.value.toLowerCase() ===
                                        newValue.toLowerCase(),
                                    );

                                    if (isDuplicate) {
                                      e.currentTarget.value = "";
                                      return;
                                    }
                                  }

                                  setCustomOptions([
                                    ...customOptions,
                                    newOption,
                                  ]);
                                  field.onChange({
                                    target: {
                                      name,
                                      value: [...values, newOption.value],
                                    },
                                  });
                                  setInputValue("");
                                }
                              }
                            }}
                            className="border-zinc-700 bg-zinc-800"
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        {allOptions.map((option) => (
                          <label
                            key={option.value}
                            className="flex cursor-pointer items-center gap-2 transition-colors hover:text-white">
                            <Checkbox
                              checked={values.includes(option.value)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange({
                                    target: {
                                      name,
                                      value: [...values, option.value],
                                    },
                                  });
                                } else {
                                  field.onChange({
                                    target: {
                                      name,
                                      value: values.filter(
                                        (v) => v !== option.value,
                                      ),
                                    },
                                  });
                                }
                              }}
                            />
                            <span className="flex-1 text-sm">
                              {option.label}
                            </span>
                            {!defaultOptions.some(
                              (opt) => opt.value === option.value,
                            ) && (
                              <div className="flex gap-1">
                                {modifiable && (
                                  <button
                                    name="update-button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setInputValue(option.label as string);
                                      setUpdatingOptionValue(option.value);
                                    }}
                                    className="rounded p-1 text-green-500 hover:bg-zinc-800 hover:text-green-400">
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                )}
                                {deletable && (
                                  <button
                                    name="delete-button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setOptionToDelete(option);
                                      setDeleteValues(values);
                                      setDeleteField(field);
                                      setIsDeleteDialogOpen(true);
                                    }}
                                    className="rounded p-1 text-red-500 hover:bg-zinc-800 hover:text-red-400">
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-zinc-700 bg-zinc-900 p-2">
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setActivePopup(null)}
                        type="button">
                        Done
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Portal.Root>
          )}
        </div>

        {showError && <p className="text-sm text-red-500">{meta.error}</p>}
      </div>
    );
  };

  if (fast) {
    return <FastField name={name}>{children}</FastField>;
  }

  return (
    <Field name={name}>
      {(fieldProps: FieldProps) => (
        <>
          {children(fieldProps)}
          <Dialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}>
            <DialogContent className="w-full max-w-[448px] !gap-0 !rounded-xl border !border-zinc-800/50 !bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] !p-6 shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-gradient mb-6 text-2xl font-bold">
                  Delete Option
                </DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete "{optionToDelete?.label}"
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  className="rounded-md bg-zinc-800 px-4 py-2.5 font-medium text-white transition-colors hover:bg-zinc-700"
                  onClick={() => {
                    setIsDeleteDialogOpen(false);
                    setOptionToDelete(null);
                    setDeleteValues([]);
                    setDeleteField(null);
                  }}>
                  Cancel
                </button>

                <button
                  className="flex items-center rounded-md bg-[#006239] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#00733e]"
                  onClick={handleDelete}>
                  Delete
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </Field>
  );
};
