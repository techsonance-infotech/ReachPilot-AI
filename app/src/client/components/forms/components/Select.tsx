"use client";

import { useField } from "formik";
import { ReactNode } from "react";
import ReactSelect, {
  GroupBase,
  MultiValue,
  Options,
  PropsValue,
  SingleValue,
  StylesConfig,
  Props as StateManagerProps,
} from "react-select";
import { FormLabel } from "../../ui/form-label";

export type SelectOption<T extends ReactNode | string = ReactNode> = {
  value: string;
  label: T;
  disabled?: boolean;
};

type Props<
  Option extends SelectOption = SelectOption,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
> = {
  name: string;
  label?: string | ReactNode;
  subLabel?: string | ReactNode;
  errorMessage?: string;
  options: Options<Option>;
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
  isLoading?: boolean;
} & Omit<StateManagerProps<Option, IsMulti, Group>, "options">;

export const Select = <
  Option extends SelectOption = SelectOption,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>({
  name,
  label,
  subLabel,
  options,
  errorMessage,
  styles,
  containerProps,
  isLoading,
  ...props
}: Props<Option, IsMulti, Group>) => {
  const [field, meta, { setValue }] = useField<string | Array<string>>(name);

  function onChange(selectedOptions: MultiValue<Option> | SingleValue<Option>) {
    if (props.isMulti && Array.isArray(selectedOptions)) {
      setValue(selectedOptions.map((option) => option.value));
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

    return props.isMulti
      ? options.filter((option) => field.value.includes(option.value))
      : options.find((option) => option.value === field.value);
  }

  const isInvalid = !!(
    meta.touched &&
    (errorMessage !== undefined || meta.error)
  );

  return (
    <div id={name} className="relative w-full" {...containerProps}>
      {label && <FormLabel className="mb-2">{label}</FormLabel>}
      {subLabel && (
        <div className="mb-3 flex items-center justify-between text-[10px]">
          {subLabel}
        </div>
      )}

      <ReactSelect
        options={options}
        onChange={onChange}
        onBlur={field.onBlur}
        closeMenuOnSelect={!props.isMulti}
        defaultValue={options?.find((option) => option.value === field.value)}
        menuPortalTarget={typeof window !== "undefined" ? document.body : null}
        isOptionDisabled={(option: Option) => option.disabled === true}
        isLoading={isLoading}
        isDisabled={props.isDisabled || isLoading}
        placeholder={isLoading ? "Loading options..." : props.placeholder}
        // FIXME: export this out to reuse in CreatableSelect component
        styles={
          {
            loadingIndicator: (provided) => ({
              ...provided,
              color: "#dddddd",
              ...styles?.loadingIndicator,
            }),
            loadingMessage: (provided) => ({
              ...provided,
              color: "#dddddd",
              ...styles?.loadingMessage,
            }),
            input: (props) => ({ ...props, color: "white", ...styles?.input }),
            control: (props, { isDisabled }) => ({
              ...props,
              fontSize: "14px",
              backgroundColor: "transparent",
              border: "1px solid #252525",
              borderRadius: "10px",
              opacity: isDisabled ? "0.4" : undefined,
              cursor: isDisabled ? "not-allowed" : undefined,
              pointerEvents: isDisabled ? "all" : undefined,
              ...styles?.control,
            }),
            valueContainer: (props) => ({
              ...props,
              padding: "4px 9px",
              flexWrap: "nowrap",
              overflowX: "auto",
              marginLeft: "4px",
              "&::-webkit-scrollbar": {
                height: "4px",
              },
              "&::-webkit-scrollbar-track": {
                background: "gray",
              },
              "&::-webkit-scrollbar-thumb": {
                background: "#b7b7b7",
              },
              ...styles?.valueContainer,
            }),
            clearIndicator: (props) => ({
              ...props,
              marginRight: "10px",
              color: "#dddddd !important",
              ...styles?.clearIndicator,
            }),
            indicatorSeparator: (props) => ({
              ...props,
              background: "#2F2F31",
              margin: "0",
              ...styles?.indicatorSeparator,
            }),
            dropdownIndicator: (props) => ({
              ...props,
              width: "50px",
              height: "50px",
              alignItems: "center",
              justifyContent: "center",
              padding: "0",
              color: "#dddddd !important",
              ...styles?.dropdownIndicator,
            }),
            multiValueLabel: (props) => ({
              ...props,
              background: "#2F2F31",
              fontSize: "14px",
              color: "white",
              padding: "0 !important",
              ...styles?.multiValueLabel,
            }),
            multiValueRemove: (props) => ({
              ...props,
              background: "#2F2F31",
              border: "none",
              padding: "0",
              marginLeft: "14px",
              ...styles?.multiValueRemove,
            }),
            multiValue: (props) => ({
              ...props,
              background: "#2F2F31",
              padding: "4px 10px",
              cursor: "pointer",
              margin: "5px",
              borderRadius: "7px",
              flex: "none",
              ...styles?.multiValue,
            }),
            menu: (props) => ({
              ...props,
              background: "#2F2F31",
              ...styles?.menu,
            }),
            option: (props, { isDisabled }) => ({
              ...props,
              background: "#2F2F31",
              opacity: isDisabled ? 0.5 : 1,
              ":hover": {
                background: isDisabled ? "unset" : undefined,
                ...props[":hover"],
              },
              ...styles?.option,
            }),
            singleValue: (props) => ({
              ...props,
              color: "white",
              ...styles?.singleValue,
            }),
            menuPortal: (props) => ({
              ...props,
              zIndex: 1000000,
              ...styles?.menuPortal,
            }),
            placeholder: (props) => ({
              ...props,
              color: "white",
              ...styles?.placeholder,
            }),
            ...styles,
          } as StylesConfig
        }
        classNames={{
          control: () =>
            "transition-all! hover:!border-white/25 focus:!border-[#63b3ed] focus:!shadow-[0_0_0_1px_#63b3ed]",
          multiValue: () => "hover:bg-gray-600 *:hover:bg-gray-600",
          multiValueRemove: () => "hover:!bg-transparent hover:!text-inherit",
          option: () => "hover:bg-gray-600",
          loadingMessage: () => "text-white",
        }}
        loadingMessage={() => "Loading options..."}
        value={getValue()}
        {...props}
      />

      {isInvalid && (
        <div className="mt-2 text-left text-sm text-red-500">
          {errorMessage ?? meta.error}
        </div>
      )}
    </div>
  );
};
