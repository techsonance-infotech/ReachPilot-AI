import {
  AlertCircle,
  Mail,
  Search,
  Trash2,
  CheckSquare,
  Square,
  X,
} from "lucide-react";
import { MailboxRow } from "@reachpilot-ai/db";
import { NewCreateSelect } from "@/client/components/forms/components/NewCreateSelect";
import { PersonaFormikProps } from "./formTypes";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { useQuery } from "@tanstack/react-query";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { BulkRemoveMailboxDialog } from "./RemoveMailboxDialog";
import { useState, useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

interface MailboxSelectionSectionProps {
  formik: PersonaFormikProps;
  mailboxes?: Pick<MailboxRow, "id" | "email">[];
  sellerPersona?: SellerPersonaRowWithMailboxes | null;
}

export const MailboxSelectionSection = ({
  formik,
  mailboxes,
  sellerPersona,
}: MailboxSelectionSectionProps) => {
  const [previousMailboxes, setPreviousMailboxes] = useState<string[]>([]);
  const isIntentionalRemovalRef = useRef(false);
  const isProcessingRemovalRef = useRef(false); // Track if we're in the middle of a removal operation

  // Bulk removal state
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedMailboxesForRemoval, setSelectedMailboxesForRemoval] =
    useState<string[]>([]);
  const [isBulkRemoveDialogOpen, setIsBulkRemoveDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: campaignSellerPersonas } = useQuery({
    ...sellerPersonaApi.campaign(sellerPersona?.id || ""),
    enabled: !!sellerPersona?.id,
  });

  // Get current associated mailboxes with full details
  const currentAssociatedMailboxes =
    mailboxes?.filter((mailbox) =>
      formik.values.mailboxes.includes(mailbox.id),
    ) || [];

  // Get filtered associated mailboxes for display
  const filteredAssociatedMailboxes = currentAssociatedMailboxes.filter(
    (mailbox) =>
      mailbox.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Bulk operations
  const handleToggleBulkMode = () => {
    setIsBulkMode(!isBulkMode);
    setSelectedMailboxesForRemoval([]);
    setSearchQuery("");
  };

  const handleMailboxSelectionToggle = (mailboxId: string) => {
    setSelectedMailboxesForRemoval((prev) =>
      prev.includes(mailboxId)
        ? prev.filter((id) => id !== mailboxId)
        : [...prev, mailboxId],
    );
  };

  const handleSelectAll = () => {
    if (
      selectedMailboxesForRemoval.length === filteredAssociatedMailboxes.length
    ) {
      setSelectedMailboxesForRemoval([]);
    } else {
      setSelectedMailboxesForRemoval(
        filteredAssociatedMailboxes.map((m) => m.id),
      );
    }
  };

  const handleBulkRemove = () => {
    if (selectedMailboxesForRemoval.length > 0) {
      setIsBulkRemoveDialogOpen(true);
    }
  };

  const handleBulkMailboxesRemoved = (removedMailboxIds: string[]) => {
    // Set flag to indicate this is an intentional removal
    isIntentionalRemovalRef.current = true;

    // Remove the mailboxes from the formik values
    const updatedMailboxes = formik.values.mailboxes.filter(
      (id) => !removedMailboxIds.includes(id),
    );
    formik.setFieldValue("mailboxes", updatedMailboxes);

    // Update previousMailboxes to the new state to prevent re-triggering
    setPreviousMailboxes(updatedMailboxes);

    // Reset processing flag after a short delay to allow API updates to settle
    setTimeout(() => {
      isProcessingRemovalRef.current = false;
      isIntentionalRemovalRef.current = false;
    }, 1000);

    // Reset bulk mode
    setIsBulkMode(false);
    setSelectedMailboxesForRemoval([]);
    setIsBulkRemoveDialogOpen(false);
  };

  // Track when mailboxes are removed to trigger the dialog
  useEffect(() => {
    // Skip if we're already processing a removal (prevents race conditions with API updates)
    if (isProcessingRemovalRef.current) {
      return;
    }

    if (
      previousMailboxes.length > 0 &&
      formik.values.mailboxes.length < previousMailboxes.length
    ) {
      // Check if this is an intentional removal from the dialog
      if (isIntentionalRemovalRef.current) {
        isIntentionalRemovalRef.current = false;
        setPreviousMailboxes(formik.values.mailboxes);
        return;
      }

      // Find which mailboxes were removed (could be single or multiple)
      const removedMailboxIds = previousMailboxes.filter(
        (id) => !formik.values.mailboxes.includes(id),
      );

      if (
        removedMailboxIds.length > 0 &&
        campaignSellerPersonas &&
        campaignSellerPersonas.length > 0
      ) {
        // Mark that we're processing a removal
        isProcessingRemovalRef.current = true;

        // Revert the change temporarily
        formik.setFieldValue("mailboxes", previousMailboxes);

        // Set the removed mailboxes for bulk dialog (works for single or multiple)
        setSelectedMailboxesForRemoval(removedMailboxIds);

        // Show the bulk dialog (handles both single and multiple removals)
        setIsBulkRemoveDialogOpen(true);
      }
    }

    // Only update previousMailboxes if we're not processing a removal
    if (!isProcessingRemovalRef.current) {
      setPreviousMailboxes(formik.values.mailboxes);
    }
  }, [
    formik.values.mailboxes,
    campaignSellerPersonas,
    mailboxes,
    previousMailboxes,
    formik,
  ]);
  return (
    <div className="mb-6">
      {formik.values.mailboxes.length === 0 ? (
        <div className="mb-3 rounded-md border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center rounded-md border border-amber-800/30 bg-amber-950/40 p-3">
            <AlertCircle className="mr-2 h-5 w-5 flex-shrink-0 text-amber-500" />
            <p className="text-sm text-amber-200">
              You haven't associated any mailboxes to this sender persona. You
              won't be able to use this sender persona in a campaign if it's not
              associated to any mailboxes
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-purple-500" />
            <span className="text-sm font-medium">Associated Mailboxes</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-400">
              {formik.values.mailboxes.length} connected
            </span>
            {formik.values.mailboxes.length > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleToggleBulkMode}
                className="h-6 px-2 text-xs">
                {isBulkMode ? (
                  <>
                    <X className="mr-1 h-3 w-3" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-1 h-3 w-3" />
                    Remove Multiple
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {!isBulkMode ? (
          <NewCreateSelect
            name="mailboxes"
            icon={<Mail className="h-4 w-4 text-purple-500" />}
            isMulti
            allowCreate={false}
            options={
              mailboxes?.map((mailbox) => ({
                value: mailbox.id,
                label: mailbox.email,
              })) || []
            }
            placeholder="Select mailboxes..."
            className="mt-2"
          />
        ) : (
          <div className="mt-2 space-y-3">
            {/* Search and Select All */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  placeholder="Search mailboxes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 border-zinc-700 bg-zinc-800 pl-9"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                className="h-8 whitespace-nowrap px-3 text-xs">
                {selectedMailboxesForRemoval.length ===
                  filteredAssociatedMailboxes.length &&
                filteredAssociatedMailboxes.length > 0 ? (
                  <>
                    <CheckSquare className="mr-1 h-3 w-3" />
                    Deselect All
                  </>
                ) : (
                  <>
                    <Square className="mr-1 h-3 w-3" />
                    Select All
                  </>
                )}
              </Button>
            </div>

            {/* Mailbox List with Checkboxes */}
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {filteredAssociatedMailboxes.length === 0 ? (
                <div className="py-4 text-center text-sm text-zinc-400">
                  {searchQuery
                    ? "No mailboxes match your search"
                    : "No associated mailboxes"}
                </div>
              ) : (
                filteredAssociatedMailboxes.map((mailbox) => {
                  const isSelected = selectedMailboxesForRemoval.includes(
                    mailbox.id,
                  );
                  return (
                    <div
                      key={mailbox.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors ${
                        isSelected
                          ? "border-blue-500 bg-blue-500/10"
                          : "border-zinc-700 bg-zinc-800/50 hover:bg-zinc-800"
                      }`}
                      onClick={() => handleMailboxSelectionToggle(mailbox.id)}>
                      {isSelected ? (
                        <CheckSquare className="h-4 w-4 flex-shrink-0 text-blue-500" />
                      ) : (
                        <Square className="h-4 w-4 flex-shrink-0 text-zinc-400" />
                      )}
                      <Mail className="h-4 w-4 flex-shrink-0 text-purple-500" />
                      <span className="truncate text-sm text-white">
                        {mailbox.email}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Remove Selected Button */}
            {selectedMailboxesForRemoval.length > 0 && (
              <div className="flex items-center justify-between border-t border-zinc-700 pt-2">
                <span className="text-sm text-zinc-400">
                  {selectedMailboxesForRemoval.length} mailbox
                  {selectedMailboxesForRemoval.length > 1 ? "es" : ""} selected
                </span>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkRemove}
                  className="h-8 px-3 text-xs">
                  <Trash2 className="mr-1 h-3 w-3" />
                  Remove Selected
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Unified removal dialog (handles both single and multiple mailbox removals) */}
      <BulkRemoveMailboxDialog
        isOpen={isBulkRemoveDialogOpen}
        onClose={() => {
          // Reset processing flag when dialog is closed without removal
          isProcessingRemovalRef.current = false;
          setIsBulkRemoveDialogOpen(false);
          setSelectedMailboxesForRemoval([]);
        }}
        mailboxesToRemove={selectedMailboxesForRemoval.map((id) => {
          const mailbox = mailboxes?.find((m) => m.id === id);
          return mailbox
            ? { id: mailbox.id, email: mailbox.email }
            : { id, email: "Unknown" };
        })}
        sellerPersonaName={sellerPersona?.name || ""}
        sellerPersonaId={sellerPersona?.id || ""}
        currentMailboxIds={formik.values.mailboxes}
        campaigns={campaignSellerPersonas || []}
        onMailboxesRemoved={handleBulkMailboxesRemoved}
      />
    </div>
  );
};
