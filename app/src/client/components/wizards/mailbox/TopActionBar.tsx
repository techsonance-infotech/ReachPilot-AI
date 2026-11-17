import { MailboxBackButton } from "@/client/components/mailboxes/MailboxBackButton";
import { Button } from "@/client/components/ui/button";
import Link from "next/link";

export const TopActionBar = ({
  provider,
}: {
  provider?: "google" | "outlook" | "any";
}) => {
  return (
    <div className="bg-background/10 sticky top-0 z-10 flex h-16 items-center justify-between border-b px-6 backdrop-blur-sm">
      <MailboxBackButton variant="ghost" provider={provider} />
      <Link href="/mailboxes">
        <Button variant="ghost">Cancel</Button>
      </Link>
    </div>
  );
};
