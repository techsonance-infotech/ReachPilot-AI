"use client";

import { useUser } from "@/client/hooks/useUser";
import { useState } from "react";
import { Plus, MailsIcon } from "lucide-react";
import Link from "next/link";
import { PageHeading } from "../../common/PageHeading";
import { Button } from "../../ui/button";
import { BulkActionsModal } from "../BulkActionsModal";

interface MailboxListHeaderProps {
  onBulkUploadSuccess?: () => void;
  onBulkDeleteSuccess?: () => void;
  onBulkAssignSuccess?: () => void;
}

export const MailboxListHeader = ({ onBulkUploadSuccess, onBulkDeleteSuccess, onBulkAssignSuccess }: MailboxListHeaderProps) => {
  const user = useUser();
  const [bulkActionsOpen, setBulkActionsOpen] = useState(false);

  return (
    <>
      <div className="flex items-start justify-between">
        <div>
          <PageHeading>Mailboxes</PageHeading>
          <p className="text-muted-foreground">
            Connect and manage your email accounts. Warm up your mailboxes to
            improve deliverability and maintain a healthy sender reputation.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={!user.canEdit}
            onClick={() => setBulkActionsOpen(true)}
          >
            <MailsIcon className="mr-2 h-4 w-4" />
            Bulk Mailbox Actions
          </Button>
          <Link href="/mailboxes/add">
            <Button disabled={!user.canEdit}>
              <Plus /> Add New Mailbox
            </Button>
          </Link>
        </div>
      </div>

      <BulkActionsModal
        isOpen={bulkActionsOpen}
        onClose={() => setBulkActionsOpen(false)}
        onBulkUploadSuccess={onBulkUploadSuccess}
        onBulkDeleteSuccess={onBulkDeleteSuccess}
        onBulkAssignSuccess={onBulkAssignSuccess}
      />
    </>
  );
};
