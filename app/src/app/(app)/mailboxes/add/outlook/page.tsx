import { OutlookMailboxWizard } from "@/client/components/wizards/mailbox/outlook/OutlookMailboxWizard";

export const dynamic = "force-dynamic";

export default async function AddMailbox() {
  return <OutlookMailboxWizard />;
}
