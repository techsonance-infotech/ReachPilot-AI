"use client";

import { MailboxListHeader } from "@/client/components/mailboxes/mailbox-list/MailboxListHeader";
import { MailboxList } from "@/client/components/mailboxes/mailbox-list/MailboxList";
import { Alert } from "@/client/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { MailboxAddonInformation } from "@/client/components/mailboxes/mailbox-list/MailboxAddonInformation";
import { BulkJobTrackerProvider } from "@/client/components/mailboxes/BulkJobTracker";

export const dynamic = "force-dynamic";

export default function Mailboxes() {
  const searchParams = useSearchParams();
  
  const handleBulkUploadSuccess = () => {
    // No need to reload - the mutation already handles query invalidation
    // The mailbox list will automatically refresh via React Query
    // This allows users to download error CSV files without page reload
  };
  
  const handleBulkDeleteSuccess = () => {
    // No need to reload - the mutation already handles query invalidation
    // The mailbox list will automatically refresh via React Query
  };
  
  const handleBulkAssignSuccess = () => {
    // No need to reload - the mutation already handles query invalidation
    // The mailbox list will automatically refresh via React Query
  };
  
  return (
    <BulkJobTrackerProvider>
      <div className="p-8">
        <MailboxListHeader 
          onBulkUploadSuccess={handleBulkUploadSuccess}
          onBulkDeleteSuccess={handleBulkDeleteSuccess}
          onBulkAssignSuccess={handleBulkAssignSuccess}
        />

        <div className="mx-auto mt-14 max-w-5xl p-6">
          {searchParams && Array.from(searchParams.keys()).includes("error") && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircleIcon className="h-4 w-4" />
              <div className="-mt-1">{searchParams.get("error")}</div>
            </Alert>
          )}

          <MailboxList />
        </div>

        <MailboxAddonInformation />
      </div>
    </BulkJobTrackerProvider>
  );
}
