"use client";

import React, { useState } from "react";

// Field configuration types based on field type
interface TextFieldConfig {
  placeholder?: string;
  max_length?: number;
}

interface TextareaFieldConfig {
  rows?: number;
  placeholder?: string;
  max_length?: number;
}

interface NumberFieldConfig {
  min?: number;
  max?: number;
  step?: number;
}

interface CurrencyFieldConfig {
  currency?: string;
  min?: number;
  max?: number;
}

interface SelectFieldConfig {
  options?: string[];
  allow_other?: boolean;
}

interface DateFieldConfig {
  min_date?: string;
  max_date?: string;
}

// Union type for field configuration
type FieldConfig =
  | TextFieldConfig
  | TextareaFieldConfig
  | NumberFieldConfig
  | CurrencyFieldConfig
  | SelectFieldConfig
  | DateFieldConfig
  | Record<string, unknown>;

// Type guards for field configuration
const isCurrencyConfig = (
  config: FieldConfig,
  fieldType: string,
): config is CurrencyFieldConfig => {
  return fieldType === "currency";
};

const isTextareaConfig = (
  config: FieldConfig,
  fieldType: string,
): config is TextareaFieldConfig => {
  return fieldType === "textarea";
};

const isNumberConfig = (
  config: FieldConfig,
  fieldType: string,
): config is NumberFieldConfig => {
  return fieldType === "number" || fieldType === "decimal";
};

const isSelectConfig = (
  config: FieldConfig,
  fieldType: string,
): config is SelectFieldConfig => {
  return fieldType === "select" || fieldType === "multi_select";
};

// JSON value types based on field type
type JsonValue =
  | string[] // For multi_select
  | string // For other JSON-stored values
  | number // For numeric JSON values
  | boolean // For boolean JSON values
  | null;

interface CustomFieldDefinition {
  id: string;
  field_name: string;
  field_label: string;
  field_type:
    | "text"
    | "textarea"
    | "number"
    | "decimal"
    | "date"
    | "datetime"
    | "boolean"
    | "select"
    | "multi_select"
    | "email"
    | "phone"
    | "url"
    | "formula"
    | "lookup"
    | "currency";
  field_config: FieldConfig;
  is_required: boolean;
}

interface CustomFieldValue {
  text_value?: string;
  number_value?: number;
  boolean_value?: boolean;
  date_value?: string;
  json_value?: JsonValue;
}

interface CustomFieldRendererProps {
  definition: CustomFieldDefinition;
  value: CustomFieldValue | null;
  isEditing: boolean;
  onChange: (value: CustomFieldValue) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const CustomFieldRenderer: React.FC<CustomFieldRendererProps> = ({
  definition,
  value,
  isEditing,
  onChange,
  onSave,
  onCancel,
}) => {
  const [localValue, setLocalValue] = useState<CustomFieldValue>(value || {});

  const handleChange = (newValue: CustomFieldValue) => {
    setLocalValue(newValue);
    onChange(newValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSave();
    }
    if (e.key === "Escape") {
      onCancel();
    }
  };

  const renderDisplayValue = () => {
    if (!value) {
      return <span className="text-gray-400">—</span>;
    }

    switch (definition.field_type) {
      case "text":
      case "email":
      case "phone":
      case "url":
        return <span>{value.text_value || "—"}</span>;

      case "textarea":
        return (
          <div className="max-w-xs truncate whitespace-pre-wrap">
            {value.text_value || "—"}
          </div>
        );

      case "number":
      case "decimal":
        return <span>{value.number_value?.toLocaleString() || "—"}</span>;

      case "currency":
        const currency = isCurrencyConfig(
          definition.field_config,
          definition.field_type,
        )
          ? definition.field_config.currency || "USD"
          : "USD";
        return (
          <span>
            {value.number_value
              ? new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency,
                }).format(value.number_value)
              : "—"}
          </span>
        );

      case "boolean":
        return (
          <span
            className={`rounded px-2 py-1 text-xs ${
              value.boolean_value
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 text-gray-800"
            }`}>
            {value.boolean_value ? "Yes" : "No"}
          </span>
        );

      case "date":
      case "datetime":
        return (
          <span>
            {value.date_value
              ? new Date(value.date_value).toLocaleDateString()
              : "—"}
          </span>
        );

      case "select":
        return <span>{value.text_value || "—"}</span>;

      case "multi_select":
        const values = (value.json_value as string[]) || [];
        return (
          <div className="flex flex-wrap gap-1">
            {values.map((val, idx) => (
              <span
                key={idx}
                className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                {val}
              </span>
            ))}
          </div>
        );

      default:
        return <span>{JSON.stringify(value)}</span>;
    }
  };

  const renderEditInput = () => {
    switch (definition.field_type) {
      case "text":
      case "email":
      case "phone":
      case "url":
        return (
          <input
            type={definition.field_type === "email" ? "email" : "text"}
            value={localValue.text_value || ""}
            onChange={(e) => handleChange({ text_value: e.target.value })}
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            placeholder={definition.field_label}
            autoFocus
          />
        );

      case "textarea":
        return (
          <textarea
            value={localValue.text_value || ""}
            onChange={(e) => handleChange({ text_value: e.target.value })}
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            rows={
              isTextareaConfig(definition.field_config, definition.field_type)
                ? definition.field_config.rows || 3
                : 3
            }
            className="w-full resize-none rounded border px-2 py-1"
            placeholder={definition.field_label}
            autoFocus
          />
        );

      case "number":
      case "decimal":
      case "currency":
        return (
          <input
            type="number"
            value={localValue.number_value || ""}
            onChange={(e) =>
              handleChange({ number_value: parseFloat(e.target.value) || 0 })
            }
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            step={
              definition.field_type === "decimal" ||
              definition.field_type === "currency"
                ? "0.01"
                : "1"
            }
            min={
              isNumberConfig(definition.field_config, definition.field_type)
                ? definition.field_config.min
                : undefined
            }
            max={
              isNumberConfig(definition.field_config, definition.field_type)
                ? definition.field_config.max
                : undefined
            }
            className="w-full rounded border px-2 py-1"
            autoFocus
          />
        );

      case "boolean":
        return (
          <select
            value={localValue.boolean_value?.toString() || "false"}
            onChange={(e) =>
              handleChange({ boolean_value: e.target.value === "true" })
            }
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            autoFocus>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        );

      case "date":
        return (
          <input
            type="date"
            value={
              localValue.date_value ? localValue.date_value.split("T")[0] : ""
            }
            onChange={(e) => handleChange({ date_value: e.target.value })}
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            autoFocus
          />
        );

      case "datetime":
        return (
          <input
            type="datetime-local"
            value={localValue.date_value || ""}
            onChange={(e) => handleChange({ date_value: e.target.value })}
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            autoFocus
          />
        );

      case "select":
        const options = isSelectConfig(
          definition.field_config,
          definition.field_type,
        )
          ? definition.field_config.options || []
          : [];
        return (
          <select
            value={localValue.text_value || ""}
            onChange={(e) => handleChange({ text_value: e.target.value })}
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            autoFocus>
            <option value="">Select...</option>
            {options.map((option: string, idx: number) => (
              <option key={idx} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "multi_select":
        // This would need a more complex multi-select component
        return (
          <input
            type="text"
            value={JSON.stringify(localValue.json_value || [])}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                handleChange({ json_value: parsed });
              } catch (_error) {
                // Invalid JSON, ignore the error
              }
            }}
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            placeholder="Enter JSON array"
            autoFocus
          />
        );

      default:
        return (
          <input
            type="text"
            value={JSON.stringify(localValue)}
            onChange={(e) => setLocalValue(JSON.parse(e.target.value || "{}"))}
            onKeyDown={handleKeyDown}
            onBlur={onSave}
            className="w-full rounded border px-2 py-1"
            autoFocus
          />
        );
    }
  };

  return (
    <div className="min-w-[120px]">
      {isEditing ? renderEditInput() : renderDisplayValue()}
    </div>
  );
};
