import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { X, AlertCircle, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { Form, Formik, useField } from "formik";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/client/components/ui/select";
import { Card } from "@/client/components/ui/card";
import { Button } from "@/client/components/ui/button";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import {
  useSyncHubspotData,
  useUpdateHubspotAuth,
  useLogoutHubspot,
} from "@/client/api/mutations/hubspot";
import log from "@/client/utils/log";
import SyncingStep from "@/client/components/settings/salesforce/steps/SyncingStep";
import CompleteStep from "@/client/components/settings/salesforce/steps/CompleteStep";
import AccountInfoCard from "@/client/components/settings/salesforce/AccountInfoCard";
import { SiHubspot } from "react-icons/si";
import { hubspotApi } from "@/client/api/query-keys/hubspot";

interface FormikSelectProps {
  name: string;
  label: string;
  description: string;
  options: string[];
  className?: string;
}

const FormikSelect: React.FC<FormikSelectProps> = ({
  name,
  label,
  description,
  options,
  ...props
}) => {
  const [field, _, helpers] = useField(name);

  return (
    <div className="mb-6">
      <label className="mb-2 flex items-center text-sm font-medium text-blue-400">
        {label} <span className="ml-2 text-xs text-zinc-500">(Optional)</span>
      </label>
      <p className="mb-3 text-sm text-zinc-300">{description}</p>

      <Select
        value={field.value}
        onValueChange={(value) => helpers.setValue(value)}
        {...props}>
        <SelectTrigger className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-3 text-sm text-white">
          <SelectValue placeholder="Select a field" />
        </SelectTrigger>
        <SelectContent className="border border-white/10 bg-[#1a1a1a]">
          <SelectItem
            value="none"
            className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white">
            None
          </SelectItem>
          {options.map((option: string) => (
            <SelectItem
              key={option}
              value={option}
              className="cursor-pointer px-3 py-2 text-sm !text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200 data-[state=checked]:!bg-white/5 data-[state=checked]:!text-white">
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

interface FormValues {
  linkedinUrlField: string;
  leadStatusField: string;
  emailBounced: string;
  emailSent: string;
  emailOpened: string;
  emailClicked: string;
  [key: string]: string;
}

interface HubspotConfigureFormProps {
  step?: "mapFields" | "syncing" | "complete";
  onComplete?: () => void;
  onDisconnect?: () => void;
  syncStats?: {
    total: number;
    imported: number;
    failed: number;
  };
}

function HubspotConfigureForm({
  step = "mapFields",
  onComplete,
  onDisconnect,
  syncStats = {
    total: 0,
    imported: 0,
    failed: 0,
  },
}: HubspotConfigureFormProps) {
  const router = useRouter();

  const {
    data: hubspotConfigurationData,
    error,
    isLoading,
  } = useQuery(hubspotApi.auth);

  const { mutateAsync: disconnectHubspot, isPending: isHubspotDisconnecting } =
    useLogoutHubspot();

  const {
    mutateAsync: syncHubspotService,
    isPending: isSyncingHubspotService,
  } = useSyncHubspotData();

  const { data: contactLists } = useQuery({
    ...hubspotApi.contactLists,
    enabled: !!hubspotConfigurationData,
  });

  const { mutateAsync: updateHubspotAuth, isPending: isUpdatingHubspotAuth } =
    useUpdateHubspotAuth();

  async function handleSubmit(values: FormValues) {
    if (!hubspotConfigurationData) {
      return;
    }

    try {
      await updateHubspotAuth({
        linkedin_url_field: values.linkedinUrlField,
        lead_status_field: values.leadStatusField,
      });

      if (onComplete) {
        onComplete();
      } else {
        await syncHubspotService();
        router.push("/lists");
      }
    } catch (error) {
      log.error("Error updating Hubspot configuration", { error });
      toast.error("Error updating Hubspot configuration");
    }
  }

  async function handleLogout() {
    if (!hubspotConfigurationData) {
      return;
    }

    try {
      await disconnectHubspot();

      if (onDisconnect) {
        onDisconnect();
      } else {
        router.refresh();
      }
    } catch (error) {
      log.error("Error disconnecting from Hubspot", { error });
      toast.error("Error disconnecting from Hubspot");
    }
  }

  const handleViewContacts = () => {
    if (!contactLists?.[0]) {
      router.push("/lists");
      return;
    }

    router.push(
      `/lists/${contactLists?.[0]?.list_id}?type=HUBSPOT&name=${contactLists?.[0]?.name}`,
    );
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error fetching data</div>;
  }

  const initialFormValues = {
    linkedinUrlField: hubspotConfigurationData?.linkedin_url_field || "none",
    leadStatusField: hubspotConfigurationData?.lead_status_field || "none",
    emailBounced: "",
    emailSent: "",
    emailOpened: "",
    emailClicked: "",
  };

  const contactFields = hubspotConfigurationData?.contact_fields || [];

  const linkedinFields = contactFields.filter(
    (field) =>
      field.toLowerCase().includes("linkedin") ||
      field.toLowerCase().includes("website"),
  );

  const leadStatusFields = contactFields.filter((field) =>
    field.toLowerCase().includes("status"),
  );

  const hubspotAccount = {
    name: "Hubspot Connected",
    instance: hubspotConfigurationData?.workspace_id || "N/A",
  };

  const linkedinOptions = [
    ...linkedinFields,
    ...contactFields.filter((field) => !linkedinFields.includes(field)),
  ];

  const statusOptions = [
    ...leadStatusFields,
    ...contactFields.filter((field) => !leadStatusFields.includes(field)),
  ];

  return (
    <Card className="card-enhanced mx-auto max-w-3xl rounded-lg border border-zinc-800 bg-zinc-950 p-8 shadow-lg">
      {step === "mapFields" && (
        <MapFieldsStep
          hubspotAccount={hubspotAccount}
          initialValues={initialFormValues}
          handleSubmit={handleSubmit}
          handleLogout={handleLogout}
          isHubspotDisconnecting={isHubspotDisconnecting}
          linkedinOptions={linkedinOptions}
          statusOptions={statusOptions}
        />
      )}

      {step === "syncing" && (
        <SyncingStep
          title="Syncing Hubspot Leads"
          description="Please wait while we sync your contacts...."
          account={hubspotAccount}
          handleLogout={handleLogout}
          isDisconnecting={isHubspotDisconnecting || isUpdatingHubspotAuth}
          isSyncing={isSyncingHubspotService}
          icon={<SiHubspot className="h-6 w-6 text-white" />}
          iconBgColor="bg-orange-500"
        />
      )}

      {step === "complete" && (
        <CompleteStep
          account={hubspotAccount}
          syncStats={syncStats}
          handleLogout={handleLogout}
          handleViewContacts={handleViewContacts}
          isDisconnecting={isHubspotDisconnecting}
          title="Hubspot"
          icon={<SiHubspot className="h-6 w-6 text-white" />}
          iconBgColor="bg-orange-500"
        />
      )}
    </Card>
  );
}

const MapFieldsStep = ({
  hubspotAccount,
  initialValues,
  handleSubmit,
  handleLogout,
  isHubspotDisconnecting,
  linkedinOptions,
  statusOptions,
}: {
  hubspotAccount: { name: string; instance: string };
  initialValues: FormValues;
  handleSubmit: (values: FormValues) => Promise<void>;
  handleLogout: () => Promise<void>;
  isHubspotDisconnecting: boolean;
  linkedinOptions: string[];
  statusOptions: string[];
}) => {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">
          Configure Hubspot Fields
        </h2>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="flex items-center rounded-md border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-700"
          disabled={isHubspotDisconnecting}>
          <X className="mr-1.5 h-4 w-4" />
          Disconnect
        </Button>
      </div>

      <AccountInfoCard
        account={hubspotAccount}
        icon={<SiHubspot className="h-7 w-7 text-white" />}
        iconBgColor="bg-orange-500"
      />

      <div className="mb-6">
        <p className="mb-2 text-zinc-300">
          Please select the Hubspot fields to use for LinkedIn URLs and contact
          status.
        </p>
        <p className="text-sm text-zinc-400">
          These fields will be used to enrich contacts and track engagement.
        </p>
      </div>

      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        enableReinitialize={true}>
        {() => (
          <Form>
            <Card className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900/30 p-6">
              <FormikSelect
                name="linkedinUrlField"
                label="LinkedIn Field"
                description="Select the field in Hubspot which contains the LinkedIn URL of contacts. This will be used to enrich the contacts while a campaign is running."
                options={linkedinOptions}
              />

              <FormikSelect
                name="leadStatusField"
                label="Lead Status Field"
                description="Select the field in Hubspot which contains the status of the contact. It will be used to sync back the status during campaign execution."
                options={statusOptions}
              />
            </Card>

            <Alert className="mb-8 flex items-center rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
              <AlertCircle className="mr-3 h-5 w-5 flex-shrink-0 text-amber-500" />
              <AlertDescription className="text-sm text-zinc-300">
                <p>
                  We'll update the status field when emails are sent and when
                  contacts reply. All email interactions will be logged as
                  engagements in Hubspot.
                </p>
              </AlertDescription>
            </Alert>

            <div className="flex justify-center">
              <Button
                type="submit"
                className="flex items-center rounded-md px-6 py-2 text-sm font-medium transition-colors hover:bg-opacity-90">
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
};

export default HubspotConfigureForm;
