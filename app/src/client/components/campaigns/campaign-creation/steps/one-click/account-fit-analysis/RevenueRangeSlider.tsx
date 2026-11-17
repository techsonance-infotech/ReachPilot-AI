import React, { useState, useEffect } from "react";
import { useField } from "formik";
import { Slider } from "@/client/components/ui/slider";
import { Label } from "@/client/components/ui/label";

const revenueOptions = [
  { value: 0, label: "$0" },
  { value: 1000000, label: "$1M" },
  { value: 10000000, label: "$10M" },
  { value: 50000000, label: "$50M" },
  { value: 100000000, label: "$100M" },
  { value: 500000000, label: "$500M" },
  { value: 1000000000, label: "$1B" },
  { value: 5000000000, label: "$5B+" },
];

type RevenueRangeSliderProps = {
  name: string;
  label: string;
  disabled?: boolean;
};

export function RevenueRangeSlider({
  name,
  label,
  disabled = false,
}: RevenueRangeSliderProps) {
  const [field, meta, helpers] = useField(name);
  const { setValue } = helpers;

  // Initialize with the full range
  const [range, setRange] = useState<[number, number]>([
    0,
    revenueOptions.length - 1,
  ]);

  // Format currency in a human-readable way
  const formatCurrency = (value: number) => {
    if (value >= 1000000000) {
      return `$${value / 1000000000}B`;
    } else if (value >= 1000000) {
      return `$${value / 1000000}M`;
    } else if (value >= 1000) {
      return `$${value}K`;
    } else {
      return `$${value}`;
    }
  };

  // Initialize form values if undefined
  useEffect(() => {
    if (
      !field.value ||
      field.value.min === undefined ||
      field.value.max === undefined
    ) {
      setValue({
        min: revenueOptions[0].value,
        max: revenueOptions[revenueOptions.length - 1].value,
      });
    }
  }, [field.value, setValue]);

  useEffect(() => {
    if (
      field.value &&
      field.value.min !== undefined &&
      field.value.max !== undefined
    ) {
      // Find the closest indices for the min and max values
      const findClosestIndex = (value: number) => {
        return revenueOptions.reduce((closestIndex, option, index) => {
          return Math.abs(option.value - value) <
            Math.abs(revenueOptions[closestIndex].value - value)
            ? index
            : closestIndex;
        }, 0);
      };

      const minIndex = findClosestIndex(field.value.min);
      const maxIndex = findClosestIndex(field.value.max);

      if (minIndex !== range[0] || maxIndex !== range[1]) {
        setRange([minIndex, maxIndex]);
      }
    }
  }, [field.value, range]);

  const handleSliderChange = (value: number[]) => {
    const [minIndex, maxIndex] = value as [number, number];
    setRange([minIndex, maxIndex]);

    setValue({
      min: revenueOptions[minIndex].value,
      max: revenueOptions[maxIndex].value,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={name} className="text-sm text-zinc-300">
          {label}
        </Label>
        <div className="text-xs font-medium text-zinc-400">
          {formatCurrency(revenueOptions[range[0]].value)} -{" "}
          {formatCurrency(revenueOptions[range[1]].value)}
        </div>
      </div>

      <div className="px-1">
        <Slider
          id={name}
          min={0}
          max={revenueOptions.length - 1}
          step={1}
          value={range}
          onValueChange={handleSliderChange}
          className="pb-1 pt-3"
          disabled={disabled}
        />
      </div>

      <div className="flex justify-between px-1 text-xs text-zinc-400">
        <div>{revenueOptions[0].label}</div>
        <div className="text-right">
          {revenueOptions[revenueOptions.length - 1].label}
        </div>
      </div>

      {meta.touched && meta.error ? (
        <div className="mt-1 text-xs text-red-500">{meta.error}</div>
      ) : null}
    </div>
  );
}
