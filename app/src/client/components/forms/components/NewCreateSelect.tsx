"use client";

import { useField } from "formik";
import { ReactElement, ReactNode, useRef } from "react";
import {
  ActionMeta,
  GroupBase,
  MultiValue,
  Options,
  PropsValue,
  SingleValue,
  StylesConfig,
  Props as StateManagerProps,
} from "react-select";
import ReactCreatableSelect from "react-select/creatable";
import { cn } from "@/client/utils/cn";
import { Label } from "../../ui/label";
import { isEqual } from "lodash";

type SelectOption = {
  value: string;
  label: ReactNode;
};

type Props<
  Option extends SelectOption = SelectOption,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
> = {
  name: string;
  label?: string | ReactNode;
  subLabel?: string;
  errorMessage?: string;
  selectAllOption?: Option;
  options: Options<Option>;
  icon: ReactElement;
  allowCreate?: boolean;
} & Omit<StateManagerProps<Option, IsMulti, Group>, "options">;

export const NewCreateSelect = <
  Option extends SelectOption = SelectOption,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>({
  name,
  label,
  subLabel,
  options,
  selectAllOption,
  errorMessage,
  icon,
  allowCreate = true,
  ...props
}: Props<Option, IsMulti, Group>) => {
  const [field, meta, { setValue }] = useField<string | Array<string>>(name);
  const valueRef = useRef(props.value);
  valueRef.current = props.value;

  const isSelectAllSelected = () =>
    (valueRef.current as MultiValue<Option>)?.length === options.length;

  const isOptionSelected = (option: Option) =>
    (valueRef.current as MultiValue<Option>)?.some(
      ({ value }) => value === option.value,
    ) || isSelectAllSelected();

  const areAllSelected = isEqual(
    Array.isArray(meta.value) ? meta.value.sort() : meta.value,
    Array.isArray(meta.value)
      ? options.map((o) => o.value).sort()
      : options.find((o) => o.value),
  );

  const getOptions = () =>
    selectAllOption
      ? areAllSelected
        ? options
        : [selectAllOption, ...options]
      : options;

  function onChange(
    selectedOptions: MultiValue<Option> | SingleValue<Option>,
    actionMeta: ActionMeta<Option>,
  ) {
    if (props.isMulti && Array.isArray(selectedOptions)) {
      if (!selectAllOption) {
        setValue(selectedOptions.map((option) => option.value));
        return;
      }

      const { action, option, removedValue } = actionMeta;

      if (
        action === "select-option" &&
        option?.value === selectAllOption.value
      ) {
        setValue(options.map((o) => o.value));
      } else if (
        (action === "deselect-option" &&
          option?.value === selectAllOption.value) ||
        (action === "remove-value" &&
          removedValue.value === selectAllOption.value)
      ) {
        setValue([]);
      } else if (
        actionMeta.action === "deselect-option" &&
        isSelectAllSelected()
      ) {
        setValue(
          options
            .filter(({ value }) => value !== option?.value)
            .map((o) => o.value),
        );
      } else {
        setValue(selectedOptions.map((option) => option.value));
      }

      return;
    }

    if (!props.isMulti && selectedOptions && !Array.isArray(selectedOptions)) {
      setValue((selectedOptions as NonNullable<SingleValue<Option>>).value);
      return;
    }

    setValue("");
  }

  function getValue(): PropsValue<Option> | undefined {
    if (!options || !field.value) {
      return undefined;
    }

    if (props.isMulti && Array.isArray(field.value)) {
      if (isSelectAllSelected()) {
        return [selectAllOption!];
      }

      const existingOptions = options.filter((option) =>
        field.value.includes(option.value),
      );

      const missingOptions = field.value.filter(
        (value) => !options.some((option) => option.value === value),
      );

      return [
        ...existingOptions,
        ...missingOptions.map(
          (v) =>
            ({
              value: v,
              label: v,
            }) as Option,
        ),
      ];
    }

    const existingOption = options.find(
      (option) => option.value === field.value,
    );

    if (!existingOption && !props.isMulti && !Array.isArray(field.value)) {
      return { value: field.value, label: field.value } as NonNullable<
        SingleValue<Option>
      >;
    }

    return existingOption;
  }

  return (
    <div className="flex flex-col">
      {label && (
        <Label
          htmlFor={name}
          className={cn(
            "flex items-center gap-2 text-sm font-medium leading-snug peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
          )}>
          {icon}
          {label}
        </Label>
      )}
      {subLabel && (
        <Label
          htmlFor={name}
          className={cn(
            "text-muted-foreground mt-2 block text-xs leading-normal",
          )}>
          {subLabel}
        </Label>
      )}

      <div className="mt-auto pt-2">
        <ReactCreatableSelect
          options={getOptions()}
          isOptionSelected={isOptionSelected}
          onChange={onChange}
          onBlur={field.onBlur}
          closeMenuOnSelect={!props.isMulti}
          defaultValue={options?.find((option) => option.value === field.value)}
          menuPortalTarget={document.body}
          isValidNewOption={() => allowCreate}
          styles={
            {
              input: (props) => ({ ...props, color: "hsl(var(--foreground))" }),
              container: () => ({
                backgroundColor: "#0f0f0f",
                borderRadius: "6px",
                border: "1px solid #27272a",
                padding: "3px 12px",
                fontSize: "14px",
              }),
              control: (props, { isDisabled }) => ({
                ...props,
                backgroundColor: "transparent",
                border: "1px solid hsl(var(--input))",
                borderRadius: "0.5rem",
                opacity: isDisabled ? "0.5" : undefined,
                cursor: isDisabled ? "not-allowed" : undefined,
                pointerEvents: isDisabled ? "all" : undefined,
                "&:hover": {
                  borderColor: "hsl(var(--input))",
                },
                "&:focus-within": {
                  borderColor: "hsl(var(--ring))",
                  boxShadow: "0 0 0 1px hsl(var(--ring))",
                },
              }),
              valueContainer: (props) => ({
                ...props,
                padding: "0",
                flexWrap: "nowrap",
                overflowX: "auto",
                "&::-webkit-scrollbar": {
                  height: "4px",
                },
                "&::-webkit-scrollbar-track": {
                  background: "hsl(var(--muted))",
                },
                "&::-webkit-scrollbar-thumb": {
                  background: "hsl(var(--muted-foreground))",
                },
              }),
              clearIndicator: (props) => ({
                ...props,
                marginRight: "0.5rem",
                color: "hsl(var(--muted-foreground)) !important",
                cursor: "pointer",
              }),
              indicatorSeparator: (props) => ({
                ...props,
                display: "none",
              }),
              placeholder: (props) => ({
                ...props,
                color: "#ababab",
                "& ~ div": {
                  display: "flex",
                },
              }),
              dropdownIndicator: (props) => ({
                ...props,
                width: 16,
                height: 16,
                alignItems: "center",
                justifyContent: "center",
                padding: "0",
                color: "#ababab",
                opacity: 0.5,
                cursor: "pointer",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  color: "white",
                  opacity: 0.8,
                },
              }),
              multiValueLabel: (props) => ({
                ...props,
                color: "#a1a1a1",
                padding: "0 !important",
              }),
              multiValueRemove: (props) => ({
                ...props,
                background: "hsl(var(--muted))",
                border: "none",
                padding: "0",
                marginLeft: "0.5rem",
              }),
              multiValue: (props) => ({
                ...props,
                background: "hsl(var(--muted))",
                padding: "0.25rem 0.5rem",
                cursor: "pointer",
                margin: "0.25rem",
                borderRadius: "0.375rem",
              }),
              menu: (props) => ({
                ...props,
                background: "",
              }),
              option: (props, { isFocused, isSelected }) => ({
                ...props,
                background: isSelected
                  ? "hsl(var(--accent))"
                  : isFocused
                    ? "hsl(var(--accent))"
                    : "transparent",
                color: isSelected ? "hsl(var(--accent-foreground))" : "black",
                fontSize: 14,
                "&:active": {
                  background: "hsl(var(--accent))",
                },
              }),
              singleValue: (props) => ({
                ...props,
                color: "hsl(var(--foreground))",
              }),
              menuPortal: (props) => ({
                ...props,
                zIndex: 1000000,
              }),
            } as StylesConfig
          }
          classNames={{
            control: () =>
              "transition-all hover:border-accent focus:border-ring focus:ring-1 focus:ring-ring !border-0",
            multiValue: () => "!bg-zinc-800 flex-none h-6",
            multiValueRemove: () => "!bg-transparent hover:!text-inherit",
            option: () =>
              "!bg-[#1a1a1a] hover:!bg-zinc-800/50 !text-zinc-400 hover:!text-white duration-200 !rounded-sm",
            menu: () =>
              "!bg-[#1a1a1a] !p-0 !px-1 !rounded-md border border-white/10 !text-sm",
          }}
          value={getValue()}
          {...props}
        />
      </div>

      {meta.touched && (errorMessage || meta.error) && (
        <p className="mt-1.5 text-sm font-medium text-red-400">
          {errorMessage ?? meta.error}
        </p>
      )}
    </div>
  );
};
