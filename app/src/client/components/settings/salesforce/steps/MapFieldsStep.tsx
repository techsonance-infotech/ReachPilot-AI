import React from "react";
import { Form, Formik } from "formik";
import { X, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/client/components/ui/select";
import { Card } from "@/client/components/ui/card";
import AccountInfoCard from "../AccountInfoCard";
import { SiSalesforce } from "react-icons/si";
import { SalesforceConfigureFormSchema } from "@/client/components/settings/salesforce/SalesforceConfigureForm";
import { SalesforceAuthRow } from "@reachpilot-ai/db";

interface MapFieldsStepProps {
  salesforceAuth: SalesforceAuthRow;
  salesforceAccount: {
    name: string;
    instance: string;
  };
  handleSubmit: (values: SalesforceConfigureFormSchema) => Promise<void>;
  handleLogout: () => Promise<void>;
  isSalesforceDisconnecting: boolean;
}

function MapFieldsStep({
  salesforceAuth,
  salesforceAccount,
  handleSubmit,
  handleLogout,
  isSalesforceDisconnecting,
}: MapFieldsStepProps) {
  const initialValues: SalesforceConfigureFormSchema = {
    linkedinUrlField: salesforceAuth?.linkedin_url_field || "none",
    leadStatusField: salesforceAuth?.lead_status_field || "none",
  };

  const allFields = [
    ...(salesforceAuth.custom_fields || []),
    ...(salesforceAuth.standard_fields || []),
  ];

  const linkedinFields = allFields.filter(
    (field) =>
      field.toLowerCase().includes("linkedin") ||
      field.toLowerCase().includes("website"),
  );

  const leadStatusFields = allFields.filter((field) =>
    field.toLowerCase().includes("status"),
  );

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">
          Configure Salesforce Fields
        </h2>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="flex items-center rounded-md border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-700"
          disabled={isSalesforceDisconnecting}>
          <X className="mr-1.5 h-4 w-4" />
          Disconnect
        </Button>
      </div>

      <AccountInfoCard
        account={salesforceAccount}
        icon={<SiSalesforce className="h-7 w-7 text-white" />}
        iconBgColor="bg-[#0094FF]"
      />

      <div className="mb-6">
        <p className="mb-2 text-zinc-300">
          Please select the Salesforce fields to use for LinkedIn URLs and
          contact status.
        </p>
        <p className="text-sm text-zinc-400">
          These fields will be used to enrich contacts and track engagement.
        </p>
      </div>

      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        enableReinitialize={true}>
        {({ values, setFieldValue }) => (
          <Form>
            <Card className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900/30 p-6">
              <div className="mb-6">
                <label className="mb-2 flex items-center text-sm font-medium text-blue-400">
                  LinkedIn Field{" "}
                  <span className="ml-2 text-xs text-zinc-500">(Optional)</span>
                </label>
                <p className="mb-3 text-sm text-zinc-300">
                  Select the field in Salesforce which contains the LinkedIn URL
                  of contacts. This will be used to enrich the contacts while a
                  campaign is running.
                </p>

                <Select
                  value={values.linkedinUrlField}
                  onValueChange={(value) =>
                    setFieldValue("linkedinUrlField", value)
                  }
                  name="linkedinUrlField">
                  <SelectTrigger className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-3 text-sm text-white">
                    <SelectValue placeholder="Select a field" />
                  </SelectTrigger>
                  <SelectContent className="border border-white/10 bg-[#1a1a1a]">
                    <SelectItem
                      value="none"
                      className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white">
                      None
                    </SelectItem>
                    {linkedinFields.map((field) => (
                      <SelectItem
                        className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white"
                        key={field}
                        value={field}>
                        {field}
                      </SelectItem>
                    ))}
                    {allFields.map(
                      (field) =>
                        !linkedinFields.includes(field) && (
                          <SelectItem
                            className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white"
                            key={field}
                            value={field}>
                            {field}
                          </SelectItem>
                        ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-2 flex items-center text-sm font-medium text-blue-400">
                  Status Field{" "}
                  <span className="ml-2 text-xs text-zinc-500">(Optional)</span>
                </label>
                <p className="mb-3 text-sm text-zinc-300">
                  Select the field in Salesforce which contains the status of
                  the contact. It will be used to sync back the status during
                  campaign execution.
                </p>

                <Select
                  value={values.leadStatusField}
                  onValueChange={(value) =>
                    setFieldValue("leadStatusField", value)
                  }
                  name="leadStatusField">
                  <SelectTrigger className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-3 text-sm text-white">
                    <SelectValue placeholder="Select a field" />
                  </SelectTrigger>
                  <SelectContent className="border border-white/10 bg-[#1a1a1a]">
                    <SelectItem
                      value="none"
                      className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white">
                      None
                    </SelectItem>
                    {leadStatusFields.map((field) => (
                      <SelectItem
                        className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white"
                        key={field}
                        value={field}>
                        {field}
                      </SelectItem>
                    ))}
                    {allFields.map(
                      (field) =>
                        !leadStatusFields.includes(field) && (
                          <SelectItem
                            className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white"
                            key={field}
                            value={field}>
                            {field}
                          </SelectItem>
                        ),
                    )}
                  </SelectContent>
                </Select>
              </div>
            </Card>

            <Alert className="mb-8 flex items-center rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
              <AlertCircle className="mr-3 h-5 w-5 flex-shrink-0 text-amber-500" />
              <AlertDescription className="text-sm text-zinc-300">
                <p>
                  We'll update the status field when emails are sent and when
                  contacts reply. All email interactions will be logged as
                  engagements in Salesforce.
                </p>
              </AlertDescription>
            </Alert>

            <div className="flex justify-center">
              <Button
                type="submit"
                className="flex items-center rounded-md bg-[#2563eb] px-6 py-2 text-sm font-medium transition-colors hover:bg-opacity-90">
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
}

export default MapFieldsStep;
