"use client";

import { useState } from "react";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/client/components/ui/radio-group";
import { CreditCard, Percent, DollarSign } from "lucide-react";

interface CouponFormProps {
  onSubmit: (data: {
    name: string;
    couponCode?: string;
    couponType: "percentage_off" | "amount_off";
    discount: number;
    duration: "once" | "forever" | "custom";
    redemptionLimit?: number;
  }) => unknown;
  isLoading?: boolean;
}

export function CouponForm({ onSubmit, isLoading = false }: CouponFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    couponCode: "",
    couponType: "percentage_off" as "percentage_off" | "amount_off",
    discount: "",
    duration: "once" as "once" | "forever" | "custom",
    redemptionLimit: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.discount) {
      return;
    }

    const discount = parseFloat(formData.discount);
    if (isNaN(discount) || discount <= 0) {
      return;
    }

    if (formData.couponType === "percentage_off" && discount > 100) {
      return;
    }

    const submitData: {
      name: string;
      couponCode?: string;
      couponType: "percentage_off" | "amount_off";
      discount: number;
      duration: "once" | "forever" | "custom";
      redemptionLimit?: number;
    } = {
      name: formData.name.trim(),
      couponType: formData.couponType,
      discount,
      duration: formData.duration,
    };

    // Add optional coupon code if provided
    if (formData.couponCode.trim()) {
      submitData.couponCode = formData.couponCode.trim();
    }

    // Add redemption limit if custom duration is selected
    if (formData.duration === "custom") {
      const redemptionLimit = parseInt(formData.redemptionLimit);
      if (isNaN(redemptionLimit) || redemptionLimit <= 0) {
        return;
      }
      submitData.redemptionLimit = redemptionLimit;
    }

    await onSubmit(submitData);

    // Reset form
    setFormData({
      name: "",
      couponCode: "",
      couponType: "percentage_off",
      discount: "",
      duration: "once",
      redemptionLimit: "",
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRadioChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name" className="text-foreground text-sm font-medium">
          Coupon Name
        </Label>
        <Input
          id="name"
          type="text"
          placeholder="First purchase discount"
          value={formData.name}
          onChange={(e) => handleInputChange("name", e.target.value)}
          className="mt-1 h-11"
          required
          disabled={isLoading}
        />
      </div>

      <div>
        <Label
          htmlFor="couponCode"
          className="text-foreground text-sm font-medium">
          Coupon Code (optional)
        </Label>
        <Input
          id="couponCode"
          type="text"
          placeholder="SAVE20 (leave empty for auto-generated)"
          value={formData.couponCode}
          onChange={(e) => handleInputChange("couponCode", e.target.value)}
          className="mt-1 h-11"
          disabled={isLoading}
        />
        <p className="text-muted-foreground mt-2 text-xs">
          If provided, this will be used as the promotional code. Otherwise, a
          code will be auto-generated.
        </p>
      </div>

      <div>
        <Label className="text-foreground text-sm font-medium">
          Coupon Type
        </Label>
        <RadioGroup
          value={formData.couponType}
          onValueChange={(value) => handleRadioChange("couponType", value)}
          className="mt-2 flex gap-4"
          disabled={isLoading}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="percentage_off" id="percentage" />
            <Label
              htmlFor="percentage"
              className="text-foreground flex items-center gap-2">
              <Percent className="h-4 w-4" />
              Percentage Off
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="amount_off" id="amount" />
            <Label
              htmlFor="amount"
              className="text-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Fixed Amount Off
            </Label>
          </div>
        </RadioGroup>
        <p className="text-muted-foreground mt-2 text-xs">
          {formData.couponType === "percentage_off"
            ? "Discount as a percentage of the total amount (e.g., 20% off)"
            : "Fixed dollar amount discount (e.g., $5.00 off the total)"}
        </p>
      </div>

      <div>
        <Label
          htmlFor="discount"
          className="text-foreground text-sm font-medium">
          {formData.couponType === "percentage_off"
            ? "Discount Percentage"
            : "Discount Amount (USD)"}
        </Label>
        <div className="relative mt-1">
          <Input
            id="discount"
            type="number"
            step="0.01"
            min="0"
            max={formData.couponType === "percentage_off" ? "100" : undefined}
            placeholder={
              formData.couponType === "percentage_off" ? "10" : "5.00"
            }
            value={formData.discount}
            onChange={(e) => handleInputChange("discount", e.target.value)}
            className="h-11 pr-8"
            required
            disabled={isLoading}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            {formData.couponType === "percentage_off" ? (
              <Percent className="text-muted-foreground h-4 w-4" />
            ) : (
              <DollarSign className="text-muted-foreground h-4 w-4" />
            )}
          </div>
        </div>
        <p className="text-muted-foreground mt-2 text-xs">
          {formData.couponType === "percentage_off"
            ? "Enter a value between 0 and 100"
            : "Enter amount in USD (e.g., 5.00 for $5 off)"}
        </p>
      </div>

      <div>
        <Label className="text-foreground text-sm font-medium">Duration</Label>
        <RadioGroup
          value={formData.duration}
          onValueChange={(value) => handleRadioChange("duration", value)}
          className="mt-2 flex flex-col gap-3"
          disabled={isLoading}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="once" id="once" />
            <Label htmlFor="once" className="text-foreground">
              One-time use
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="forever" id="forever" />
            <Label htmlFor="forever" className="text-foreground">
              Forever
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="custom" id="custom" />
            <Label htmlFor="custom" className="text-foreground">
              Custom limit
            </Label>
          </div>
        </RadioGroup>

        {formData.duration === "custom" && (
          <div className="mt-3">
            <Label
              htmlFor="redemptionLimit"
              className="text-foreground text-sm font-medium">
              Redemption Limit
            </Label>
            <Input
              id="redemptionLimit"
              type="number"
              min="1"
              placeholder="Enter number of uses allowed"
              value={formData.redemptionLimit}
              onChange={(e) =>
                handleInputChange("redemptionLimit", e.target.value)
              }
              className="mt-1 h-11"
              required={formData.duration === "custom"}
              disabled={isLoading}
            />
            <p className="text-muted-foreground mt-2 text-xs">
              Total number of times this coupon can be redeemed across all
              customers
            </p>
          </div>
        )}

        <p className="text-muted-foreground mt-2 text-xs">
          {formData.duration === "once"
            ? "Coupon can only be used once per customer"
            : formData.duration === "forever"
              ? "Coupon can be used multiple times by the same customer"
              : "Coupon has a custom redemption limit across all customers"}
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setFormData({
              name: "",
              couponCode: "",
              couponType: "percentage_off",
              discount: "",
              duration: "once",
              redemptionLimit: "",
            });
          }}
          disabled={isLoading || formData.name.trim() === ""}>
          Reset
        </Button>
        <Button
          type="submit"
          disabled={
            isLoading ||
            !formData.name.trim() ||
            !formData.discount ||
            (formData.duration === "custom" && !formData.redemptionLimit)
          }>
          {isLoading ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
              Creating...
            </>
          ) : (
            <>
              <CreditCard className="mr-2 h-4 w-4" />
              Create Coupon
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
