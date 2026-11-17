import { Linkedin, X } from "lucide-react";
import { Label } from "@/client/components/ui/label";
import { LinkedInAccount, PersonaFormikProps } from "./formTypes";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { AlertTriangle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import INTooltip from "@/client/components/common/INTooltip";

interface LinkedInSelectionSectionProps {
  formik: PersonaFormikProps;
  linkedinAccounts: LinkedInAccount[];
  sellerPersona?: SellerPersonaRowWithMailboxes | null;
}

export const LinkedInSelectionSection = ({
  formik,
  linkedinAccounts,
  sellerPersona,
}: LinkedInSelectionSectionProps) => {
  const selectedAccounts = Array.isArray(formik.values.linkedin_account)
    ? formik.values.linkedin_account
    : formik.values.linkedin_account
      ? [formik.values.linkedin_account]
      : [];

  const { data: campaignSellerPersonas } = useQuery({
    ...sellerPersonaApi.campaign(sellerPersona?.id || ""),
    enabled: !!sellerPersona?.id,
  });

  const handleAccountSelect = (accountId: string) => {
    if (!selectedAccounts.includes(accountId)) {
      const newSelection = [...selectedAccounts, accountId];
      formik.setFieldValue("linkedin_account", newSelection);
    }
  };

  const removeAccount = (accountId: string) => {
    const newSelection = selectedAccounts.filter((id) => id !== accountId);
    formik.setFieldValue("linkedin_account", newSelection);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Label className="flex items-center">
          Associated LinkedIn accounts
        </Label>
        <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-400">
          {selectedAccounts.length} of {linkedinAccounts.length} connected
        </span>
      </div>

      <div className="mb-3 rounded-md border border-zinc-800 bg-zinc-900/50 p-4">
        {selectedAccounts.length === 0 ? (
          <div className="flex items-center rounded-md border border-amber-800/30 bg-amber-950/40 p-3">
            <AlertTriangle className="mr-2 h-5 w-5 flex-shrink-0 text-amber-500" />
            <p className="text-sm text-amber-200">
              You haven't associated any LinkedIn accounts to this persona. You
              won't be able to use this persona in a campaign if it's not
              associated to any LinkedIn accounts.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {linkedinAccounts
              .filter((account) => selectedAccounts.includes(account.id))
              .map((account) => (
                <div
                  key={account.id}
                  className="flex items-center rounded-md bg-zinc-800 px-3 py-1 text-xs text-white">
                  <div className="mr-2 flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-zinc-700">
                    {account.photo_url ? (
                      <img
                        src={account.photo_url}
                        alt="LinkedIn Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Linkedin className="h-3 w-3 text-zinc-400" />
                    )}
                  </div>
                  <span className="mr-1.5">
                    {account.name || account.email}
                  </span>
                  <button
                    type="button"
                    className="text-zinc-500 transition-colors hover:text-red-400"
                    // onClick={() => removeAccount(account.id)}>
                    onClick={() => {
                      if (
                        (campaignSellerPersonas || []).length > 0 &&
                        sellerPersona?.linkedin_accounts?.some(
                          (linkedinAcc) => linkedinAcc?.id === account?.id,
                        )
                      ) {
                        return;
                      }
                      removeAccount(account.id);
                    }}>
                    <INTooltip
                      content={
                        (campaignSellerPersonas || []).length > 0 &&
                        sellerPersona?.linkedin_accounts?.some(
                          (linkedinAcc) => linkedinAcc?.id === account?.id,
                        )
                          ? "This sender persona is associated with a campaign"
                          : "Remove this mailbox"
                      }>
                      <X className="h-3 w-3" />
                    </INTooltip>
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Select
          key={`linkedin-select-${selectedAccounts.join("-")}`}
          disabled={
            selectedAccounts.length >= 1 &&
            linkedinAccounts.length !== undefined
          }
          onValueChange={handleAccountSelect}>
          <SelectTrigger
            className={`mr-2 h-auto w-full rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-[9px] text-white ${
              linkedinAccounts.length === selectedAccounts.length &&
              linkedinAccounts.length !== undefined
                ? "cursor-not-allowed opacity-70"
                : ""
            }`}>
            <SelectValue
              placeholder={
                selectedAccounts.length >= 1 &&
                linkedinAccounts.length !== undefined
                  ? "No LinkedIn accounts to select"
                  : "Add LinkedIn account..."
              }
            />
          </SelectTrigger>
          <SelectContent className="bg-zinc-800">
            {linkedinAccounts &&
            linkedinAccounts.filter(
              (account) => !selectedAccounts.includes(account.id),
            ).length > 0 ? (
              linkedinAccounts
                .filter((account) => !selectedAccounts.includes(account.id))
                .map((account) => (
                  <SelectItem
                    key={account.id}
                    value={account.id}
                    className="text-zinc-400 hover:!bg-zinc-700/20 hover:!text-white">
                    <div className="flex items-center">
                      <div className="mr-2 flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-zinc-700">
                        {account.photo_url ? (
                          <img
                            src={account.photo_url}
                            alt="LinkedIn Profile"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Linkedin className="h-3 w-3 text-zinc-400" />
                        )}
                      </div>
                      <span>{account.name || account.email}</span>
                    </div>
                  </SelectItem>
                ))
            ) : (
              <div className="px-2 py-2 text-sm text-zinc-500">
                All LinkedIn accounts are already selected
              </div>
            )}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
