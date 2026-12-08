"use client";

import { Slider } from "../../ui/slider";
import { Text } from "@/client/components/ui/text";
import { SubscriptionCreditProductRow } from "@reachpilot-ai/db";
import { Formik, Form, FormikConfig, Field, FieldProps } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Button } from "../../ui/button";

const formValues = z.record(z.string(), z.string()).refine((data) => {
  return (
    Object.values(data).reduce((acc, value) => acc + Number(value), 0) !== 0
  );
});

export type PurchaseCreditsFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

export type PurchaseCreditsFormProps = {
  subscriptionCreditProducts: SubscriptionCreditProductRow[];
} & FormikConfig<PurchaseCreditsFormValues>;

type CreditPriceEstimateProps = {
  pricePerUnit: number;
  unitAmount: number;
  unitLabel: string;
  value: number;
};

const CreditPriceEstimate = ({
  pricePerUnit,
  unitAmount,
  unitLabel,
  value,
}: CreditPriceEstimateProps) => {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  return (
    <div className="min-w-[240px] rounded-[12px] border border-[#282828] bg-[#0D0D0D] px-4 py-2">
      <div className="flex flex-col gap-1">
        <Text className="text-sm font-semibold text-white">
          {value.toLocaleString()} {unitLabel}
        </Text>
        <Text className="text-xs font-medium text-[#FFB800]">
          {formatter.format((value / unitAmount) * pricePerUnit)}
        </Text>
      </div>
    </div>
  );
};

export const PurchaseCreditsForm = ({
  initialValues,
  subscriptionCreditProducts,
  ...props
}: PurchaseCreditsFormProps) => {
  return (
    <Formik
      validationSchema={validationSchema}
      initialValues={initialValues}
      {...props}>
      {({ isSubmitting, values, isValid, dirty }) => (
        <Form>
          <div className="flex gap-8">
            <div className="flex flex-col gap-7" style={{ flex: "70%" }}>
              {Object.keys(initialValues).map((key) => {
                const subscriptionCreditProduct =
                  subscriptionCreditProducts.find(
                    (product) => product.internal_name === key,
                  )!;

                return (
                  <div className="flex items-center gap-6" key={key}>
                    <Field name={key}>
                      {({ field, meta, form }: FieldProps) => (
                        <Slider
                          min={0}
                          max={subscriptionCreditProduct.unit_amount * 30}
                          step={subscriptionCreditProduct.unit_amount}
                          {...field}
                          value={[Number(meta.value)]}
                          onValueChange={(value) => {
                            form.setFieldValue(field.name, value.toString());
                          }}
                        />
                      )}
                    </Field>
                    <CreditPriceEstimate
                      pricePerUnit={subscriptionCreditProduct.price_per_unit}
                      unitAmount={subscriptionCreditProduct.unit_amount}
                      unitLabel={subscriptionCreditProduct.name}
                      value={Number(values[key])}
                    />
                  </div>
                );
              })}
            </div>

            <div className="h-auto w-px bg-gray-500" />

            <div className="flex flex-col gap-7" style={{ flex: "30%" }}>
              <div className="rounded-[12px] border border-[#282828] bg-[#0D0D0D] px-5 py-3">
                <div className="mb-4 text-base font-semibold text-white">
                  Order Summary
                </div>
                <div className="flex flex-col gap-2">
                  {Object.keys(values).map((key) => {
                    const value = Number(values[key]);
                    if (value <= 0) {
                      return;
                    }

                    const product = subscriptionCreditProducts.find(
                      (p) => p.internal_name === key,
                    )!;
                    const itemTotal =
                      (value / product.unit_amount) * product.price_per_unit;

                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-3">
                        <Text className="text-sm text-gray-300">
                          {value.toLocaleString()} {product.name}
                        </Text>
                        <Text className="text-sm text-[#FFB800]">
                          ${itemTotal.toLocaleString()}
                        </Text>
                      </div>
                    );
                  })}
                  <div className="mt-2 border-t border-[#282828] pt-2">
                    <div className="flex items-center justify-between">
                      <Text className="text-sm font-semibold text-white">
                        Total
                      </Text>
                      <Text className="text-sm font-semibold text-[#FFB800]">
                        $
                        {Object.keys(values)
                          .reduce((total, key) => {
                            const value = Number(values[key]);
                            if (value > 0) {
                              const product = subscriptionCreditProducts.find(
                                (p) => p.internal_name === key,
                              )!;
                              return (
                                total +
                                (value / product.unit_amount) *
                                  product.price_per_unit
                              );
                            }
                            return total;
                          }, 0)
                          .toLocaleString()}
                      </Text>
                    </div>
                  </div>
                </div>
              </div>

              <div className="sticky bottom-8 mt-auto w-full px-5">
                <Button
                  type="submit"
                  disabled={isSubmitting || !(isValid && dirty)}
                  className="w-full">
                  Purchase Credits
                </Button>
              </div>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};
