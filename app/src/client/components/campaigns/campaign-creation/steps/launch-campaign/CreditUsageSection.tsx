import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { Label } from "@/client/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/client/components/ui/radio-group";
import { Input } from "@/client/components/ui/input";
import { useFormikContext } from "formik";

interface CreditUsageSectionProps {
  autoPurchaseBundleCredit: boolean;
  creditLimit: number;
  isViewOnly?: boolean;
  errors?: {
    creditLimit?: string;
  };
}

const CreditUsageSection = ({
  autoPurchaseBundleCredit,
  creditLimit,
  isViewOnly,
  errors,
}: CreditUsageSectionProps) => {
  const { setFieldValue } = useFormikContext();
  const [creditOption, setCreditOption] = useState<boolean>(
    autoPurchaseBundleCredit,
  );
  const [creditLimitValue, setCreditLimitValue] = useState<number>(creditLimit);

  const handleCreditOptionChange = (value: string) => {
    const newValue = value === "auto-purchase";
    setCreditOption(newValue);
    setFieldValue("autoPurchaseBundleCredit", newValue);
  };

  const handleCreditLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value);
    setCreditLimitValue(newValue);
    setFieldValue("creditLimit", newValue);
    if (newValue > 0) {
      setFieldValue("autoPurchaseBundleCredit", true);
    }
  };

  return (
    <div className="mb-12">
      <div className="grid grid-cols-1 gap-6">
        <div className="relative overflow-hidden rounded-lg border border-zinc-800/40 bg-zinc-900/30 p-5">
          <div className="absolute inset-0 bg-[conic-gradient(at_top_right,var(--tw-gradient-stops))] from-zinc-900/0 via-zinc-900/5 to-zinc-900/0"></div>
          <div className="relative">
            <div className="mb-4">
              <div className="mb-3 flex items-center">
                <Sparkles className="mr-2 h-4 w-4 text-amber-400" />
                <Label className="text-sm font-medium text-zinc-300">
                  If Lead or AI Research credits are exhausted while running the
                  campaign:
                </Label>
              </div>
              <RadioGroup
                value={creditOption ? "auto-purchase" : "pause"}
                aria-readonly={isViewOnly}
                disabled={isViewOnly}
                onValueChange={handleCreditOptionChange}
                className="space-y-2">
                <div className="flex items-center space-x-3 rounded-lg border border-zinc-800/40 bg-zinc-900/50 p-2.5 backdrop-blur-sm transition-colors hover:bg-zinc-900/70">
                  <RadioGroupItem
                    value="pause"
                    id="pause"
                    className="border-zinc-600 text-amber-400"
                  />
                  <Label
                    htmlFor="pause"
                    className="cursor-pointer text-sm text-zinc-300">
                    Pause campaign (and let you manually purchase)
                  </Label>
                </div>
                <div className="flex flex-col space-y-3 rounded-lg border border-zinc-800/40 bg-zinc-900/50 p-2.5 backdrop-blur-sm transition-colors hover:bg-zinc-900/70">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem
                      value="auto-purchase"
                      id="auto-purchase"
                      className="border-zinc-600 text-amber-400"
                    />
                    <Label
                      htmlFor="auto-purchase"
                      className="cursor-pointer text-sm text-zinc-300">
                      Time is money, do not interrupt campaign. Auto-purchase
                      credits up to in $50 increments
                    </Label>
                  </div>
                  <div className="ml-7">
                    <Label className="mb-1 block text-xs text-zinc-400">
                      Spend budget limit
                    </Label>
                    <div className="flex items-center">
                      <span className="mr-2 text-zinc-400">$</span>
                      <Input
                        type="number"
                        value={creditLimitValue}
                        onChange={handleCreditLimitChange}
                        disabled={isViewOnly}
                        className="h-10 w-24 border-zinc-800 bg-zinc-950/80 px-3 text-sm text-white shadow-sm backdrop-blur-md focus:border-amber-600 focus:ring-1 focus:ring-amber-500/20"
                      />
                    </div>
                    {errors?.creditLimit && (
                      <p className="ml-5 mt-1 text-xs text-red-400">
                        {errors?.creditLimit}
                      </p>
                    )}
                  </div>
                </div>
              </RadioGroup>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditUsageSection;
