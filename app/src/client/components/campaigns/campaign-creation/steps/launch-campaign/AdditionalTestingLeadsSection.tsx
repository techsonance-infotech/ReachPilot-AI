import { useQuery } from "@tanstack/react-query";
import { Field, FieldProps } from "formik";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { listApi } from "@/client/api/query-keys/list";
import { FormDescription } from "@/client/components/ui/form";
import { AlertCircle, Users } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";

interface AdditionalTestingLeadsSectionProps {
  isViewOnly?: boolean;
}

export const AdditionalTestingLeadsSection = ({
  isViewOnly,
}: AdditionalTestingLeadsSectionProps) => {
  const { data: contactLists, isLoading: isLoadingContactLists } = useQuery(
    listApi.all("", "CONTACT"),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="mt-1">
          <Users className="h-5 w-5 text-green-500" />
        </div>
        <div className="flex-1">
          <h3 className="text-foreground text-sm font-medium">
            Select Additional Testing Leads (Optional)
          </h3>
          <FormDescription className="text-muted-foreground mt-1 text-sm">
            Choose an email list to send test emails to first, regardless of
            campaign type. These leads will receive emails before the main
            campaign audience.
          </FormDescription>
        </div>
      </div>

      <Field name="additionalTestingLeadsListId">
        {({ field, form }: FieldProps) => (
          <div className="space-y-2">
            <Select
              name={field.name}
              value={field.value}
              onValueChange={(value) => {
                const selectedList = contactLists?.find(
                  (list) => list.id === value,
                );
                form.setFieldValue(field.name, value === "none" ? "" : value);
                form.setFieldValue(
                  "additionalTestingLeadsListName",
                  value === "none" || !selectedList ? "" : selectedList.name,
                );
              }}
              disabled={isViewOnly}>
              <SelectTrigger className="bg-background h-11">
                <SelectValue placeholder="Select a contact list (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  None (no additional testing leads)
                </SelectItem>
                {isLoadingContactLists ? (
                  <SelectItem value="loading" disabled>
                    Loading lists...
                  </SelectItem>
                ) : contactLists?.length ? (
                  contactLists.map((list) => (
                    <SelectItem key={list.id} value={list.id}>
                      {list.name} ({list.count}{" "}
                      {list.count === 1 ? "contact" : "contacts"})
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-lists" disabled>
                    No contact lists found
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        )}
      </Field>

      <Alert className="border-blue-500/20 bg-blue-500/10">
        <AlertCircle className="h-4 w-4 text-blue-500" />
        <AlertDescription className="text-blue-200">
          <strong>How it works:</strong> If you select a contact list, these
          leads will be sent emails first before the main campaign audience.
          This is useful for testing your campaign with a smaller group before
          launching to your full target audience.
        </AlertDescription>
      </Alert>
    </div>
  );
};
