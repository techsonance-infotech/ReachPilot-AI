"use client";

import React, { useState, useEffect, useRef } from "react";
import { Badge } from "@/client/components/ui/badge";
import { X } from "lucide-react";

export type TagInputProps = {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
  required?: boolean;
  helpText?: string;
};

export function TagInput({
  value = [],
  onChange,
  placeholder = "Add more...",
  disabled = false,
  className = "",
  label,
  required,
  helpText,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Ensure the displayed value is always up-to-date with props
  const [internalValue, setInternalValue] = useState<string[]>(value);

  // Keep internal state in sync with external props
  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  const handleRemoveTag = (tagToRemove: string) => {
    if (disabled) {
      return;
    }

    const updatedTags = internalValue.filter((tag) => tag !== tagToRemove);
    setInternalValue(updatedTags);
    // Safe logging in development only
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.log("Tag removed, new tags:", updatedTags);
    }
    onChange(updatedTags);
  };

  const handleAddTag = (newTag: string) => {
    if (!newTag.trim() || disabled) {
      return;
    }

    const trimmedTag = newTag.trim();
    if (!internalValue.includes(trimmedTag)) {
      const updatedTags = [...internalValue, trimmedTag];
      setInternalValue(updatedTags);
      // Safe logging in development only
      if (process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.log("Tag added, new tags:", updatedTags);
      }
      onChange(updatedTags);
    }
    setInputValue("");

    // Focus back on the input to allow continuous adding
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag(inputValue);
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      handleAddTag(inputValue);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="mb-2 block text-sm font-medium text-zinc-300">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div
        className={`flex min-h-[40px] w-full flex-wrap items-center gap-1.5 rounded-lg border border-zinc-700/60 bg-[#0a0a0e]/80 p-1.5 focus-within:border-emerald-400/60 focus-within:ring-2 focus-within:ring-emerald-400/30 ${
          disabled ? "opacity-70" : ""
        } ${className}`}
        onClick={() => inputRef.current?.focus()} // Focus input when container is clicked
      >
        {internalValue
          .filter((tag) => tag !== "")
          .map((tag, index) => (
            <Badge
              key={`${tag}-${index}`}
              variant="secondary"
              className="flex items-center gap-1 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700">
              {tag}
              {!disabled && (
                <X
                  className="ml-1 h-3 w-3 cursor-pointer text-zinc-400 hover:text-zinc-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveTag(tag);
                  }}
                />
              )}
            </Badge>
          ))}
        <input
          ref={inputRef}
          className="min-w-[120px] flex-1 border-none bg-transparent text-white outline-none focus:outline-none focus:ring-0"
          placeholder={internalValue.length === 0 ? placeholder : "Add more..."}
          disabled={disabled}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
      </div>
      {helpText && <p className="text-xs text-zinc-500">{helpText}</p>}
    </div>
  );
}
