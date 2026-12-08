import { Label } from "@/client/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/client/components/ui/radio-group";
import { campaignRecipientTimezoneSetting, weekday } from "@reachpilot-ai/db";
import { Card } from "@/client/components/ui/card";
import { Field, FieldProps } from "formik";
import { Clock, Globe } from "lucide-react";
import { MultiSelectBadge } from "@/client/components/forms/components/MultiSelectBadge";

const recipientTimezoneOptions = [
  {
    label: "Auto-detect",
    value: campaignRecipientTimezoneSetting.Values.Automatic,
  },
  {
    label: "Fallback (California, US)",
    value: campaignRecipientTimezoneSetting.Values.Fallback,
  },
];

export const SendingSchedule = ({ isViewOnly }: { isViewOnly?: boolean }) => {
  return (
    <Card className="grid grid-cols-2 gap-6 shadow-none">
      <div>
        <Label className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-blue-500" />
          Recipient timezone
        </Label>

        <Field name="recipientTimezone">
          {({ field, form }: FieldProps) => (
            <RadioGroup
              aria-readonly={isViewOnly}
              name={field.name}
              value={field.value}
              onValueChange={(value) => {
                form.setFieldValue(field.name, value);
              }}
              disabled={isViewOnly}
              className="mt-4">
              {recipientTimezoneOptions.map((option) => (
                <Label key={option.value} htmlFor={option.value}>
                  <Card className="flex cursor-pointer flex-row items-center gap-3 bg-transparent p-3 shadow-none">
                    <RadioGroupItem value={option.value} id={option.value} />
                    {option.label}
                  </Card>
                </Label>
              ))}
            </RadioGroup>
          )}
        </Field>
      </div>

      <div>
        <Label className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-blue-500" />
          Days to send
        </Label>
        <div className="mt-4">
          <MultiSelectBadge
            name="sendingSchedule"
            labels={Object.values(weekday.Values)}
            label="Select days to send"
            disabled={isViewOnly}
            format="array"
          />
        </div>
      </div>
    </Card>
  );
};
