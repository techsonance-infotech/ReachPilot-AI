"use client";

import { FormikConfig, useFormik, FormikProvider, Form } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { IntentSignalsCard } from "./IntentSignalsCard";
import { Button } from "@/client/components/ui/button";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { Label } from "@/client/components/ui/label";

export const formSchema = z.object({
  signals: z.array(z.string()),
  leadsCount: z.string().default("50"),
});

export type LeadFitAnalysisFormSchema = z.infer<typeof formSchema>;

const validationSchema = toFormikValidationSchema(formSchema);

export type LeadFitAnalysisFormProps =
  FormikConfig<LeadFitAnalysisFormSchema> & {
    isViewOnly?: boolean;
  };

export function LeadFitAnalysisForm({
  isViewOnly,
  ...props
}: LeadFitAnalysisFormProps) {
  const formik = useFormik<LeadFitAnalysisFormSchema>({
    initialValues: {
      signals: props.initialValues?.signals || [],
      leadsCount: props.initialValues?.leadsCount || "50",
    },
    validationSchema,
    onSubmit: props.onSubmit,
  });

  const leadList = [
    { name: "10", value: "10" },
    { name: "20", value: "20" },
    { name: "50", value: "50" },
    { name: "100", value: "100" },
  ];

  return (
    <FormikProvider value={formik}>
      <Form className="space-y-8">
        <div className="relative isolate rounded-lg border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
          <IntentSignalsCard leadSignals={true} isViewOnly={isViewOnly} />
        </div>
        <div className="relative isolate w-full rounded-lg border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
          <Label className="text-sm font-medium text-zinc-400">
            Leads to display in preview
          </Label>
          <Select
            name="leadsCount"
            value={formik.values.leadsCount}
            onValueChange={(value) => {
              formik.setFieldValue("leadsCount", value);
            }}>
            <SelectTrigger className="bg-input mt-2 h-11">
              <SelectValue placeholder="Select number of leads to analyze" />
            </SelectTrigger>
            <SelectContent>
              {leadList?.map((list) => (
                <SelectItem key={list.name} value={list.value}>
                  {list.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <Button
                  className="flex w-full items-center gap-2"
                  size="xl"
                  type="submit"
                  icon={<Search className="h-5 w-5" />}
                  isLoading={formik.isSubmitting}
                  disabled={isViewOnly || !formik.values?.signals?.length}>
                  Find Matching Leads
                </Button>
              </div>
            </TooltipTrigger>
            {!isViewOnly && !formik.values?.signals?.length && (
              <TooltipContent className="bg-popover text-popover-foreground p-4 text-sm">
                Please add at least one intent signal to find matching leads
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      </Form>
    </FormikProvider>
  );
}
