import { Field, FieldProps, Form, Formik } from "formik";
import { ComponentProps } from "react";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { useStopSequenceForLead } from "@/client/api/mutations/campaign";
import { stopSequenceForLeadBody } from "@/common/models/api/campaigns/generate";
import toast from "react-hot-toast";

export const StopSequenceForLeadModal = (
  props: ComponentProps<typeof Dialog> & { campaignId: string },
) => {
  const {
    mutateAsync: stopSequenceForLead,
    isPending: isStopSequenceForLeadPending,
  } = useStopSequenceForLead({
    onError: (error) => {
      toast.error(error.message ?? "Failed to stop sequence for leads");
    },
    onSuccess: () => {
      toast.success("Sequence stopped for leads");
      props.onOpenChange?.(false);
    },
  });

  return (
    <Dialog {...props}>
      <DialogContent className="gap-0">
        <DialogHeader>
          <DialogTitle>Stop Sequence for Lead</DialogTitle>
        </DialogHeader>
        <DialogDescription className="mt-1">
          Enter the emails that we should pause this campaign for
        </DialogDescription>

        <Formik
          initialValues={{
            leadEmails: "",
          }}
          onSubmit={async (values) => {
            const leadEmails = values.leadEmails
              .split(",")
              .filter(Boolean)
              .map((email) => email.trim());

            // Remove duplicates
            const uniqueLeadEmails = [...new Set(leadEmails)];

            if (uniqueLeadEmails.length === 0) {
              toast.error("No lead emails provided");
              return;
            }

            // Validate lead emails
            const { success } = stopSequenceForLeadBody.safeParse({
              leadEmails: uniqueLeadEmails,
            });

            if (!success) {
              toast.error("Invalid lead emails");
              return;
            }

            await stopSequenceForLead({
              campaignId: props.campaignId,
              leadEmails: uniqueLeadEmails,
            });
          }}>
          <Form>
            <div className="mb-8 mt-6 space-y-1">
              <Label>Lead Emails</Label>
              <Field name="leadEmails">
                {({ field }: FieldProps) => (
                  <Input
                    {...field}
                    placeholder="Enter comma separated lead emails"
                    className="rounded-lg"
                  />
                )}
              </Field>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => props.onOpenChange?.(false)}>
                Cancel
              </Button>
              <Button disabled={isStopSequenceForLeadPending}>
                {isStopSequenceForLeadPending ? "Stopping..." : "Stop Sequence"}
              </Button>
            </DialogFooter>
          </Form>
        </Formik>
      </DialogContent>
    </Dialog>
  );
};
