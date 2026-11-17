import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import { cn } from "@/client/utils/cn";
import { CsvRow } from "@/common/models/api/lists";
import { ExternalLink, Info } from "lucide-react";
import { Alert, AlertDescription } from "../../ui/alert";

interface ContactListDialogProps {
  contacts: CsvRow[];
  buttonText: string;
  title: string;
  description?: string;
  buttonClassName?: string;
}

export function ContactListDialog({
  contacts,
  buttonText,
  title,
  description,
  buttonClassName,
}: ContactListDialogProps) {
  if (contacts.length === 0) {
    return null;
  }

  return (
    <Dialog>
      <div className="mt-3">
        <DialogTrigger asChild>
          <button
            className={cn(
              "flex items-center text-sm text-blue-400 hover:text-blue-300 hover:underline",
              buttonClassName,
            )}>
            {buttonText}
            <ExternalLink className="ml-1 h-3 w-3" />
          </button>
        </DialogTrigger>
      </div>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {title} ({contacts.length})
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <Alert className="bg-white/5 !pt-2.5">
          <Info className="h-4 w-4" />
          <AlertDescription>
            Contacts with the same email or LinkedIn URL are considered
            duplicates. Only one unique contact is kept.
          </AlertDescription>
        </Alert>
        <div className="mt-2 max-h-60 overflow-y-auto rounded border p-2">
          <ol
            className={cn(
              "list-decimal pl-6 text-sm text-zinc-300 marker:text-zinc-400",
              {
                "pl-8": contacts.length >= 100,
              },
            )}>
            {contacts.map((contact, index) => {
              // Find a displayable value for the contact (email preferred)
              const email = Object.entries(contact).find(
                ([key]) => key.toLowerCase() === "email",
              )?.[1];

              const linkedin = Object.entries(contact).find(
                ([key]) =>
                  key.toLowerCase() === "linkedin_url" ||
                  key.toLowerCase() === "linkedin",
              )?.[1];

              const name = Object.entries(contact).find(
                ([key]) =>
                  key.toLowerCase() === "name" ||
                  key.toLowerCase() === "first_name",
              )?.[1];

              const displayValue =
                email || linkedin || name || "Unknown contact";

              return (
                <li key={index} className="break-all py-0.5">
                  {displayValue as string}
                </li>
              );
            })}
          </ol>
        </div>
      </DialogContent>
    </Dialog>
  );
}
