import { toName } from "@/common/utils/text/convert";
import { BuyerPersona } from "@reachpilot-ai/db";
import Loader from "../Loader";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/client/components/ui/avatar";
import { SecureEmailHtml } from "@/client/utils/secureHtmlRenderer";

type Email = {
  body_html: string;
  body_text: string;
  subject: string;
};

type PreviewEmailProps = {
  email: Email;
  buyerPersona: BuyerPersona | Record<string, unknown>;
  loading?: boolean;
};

const EmailPreview = ({ email, buyerPersona, loading }: PreviewEmailProps) => {
  // Default person data
  const defaultPerson = {
    first_name: "Example",
    last_name: "Recipient",
    photo_url: null,
  };

  // Create a safe accessor for the person data
  const safeGetPerson = () => {
    try {
      // Try to access the data as a BuyerPersona
      const typedPersona = buyerPersona as BuyerPersona;
      if (typedPersona.leads?.people?.length > 0) {
        return typedPersona.leads.people[0];
      }
    } catch (_e) {
      // Ignore errors
    }
    return defaultPerson;
  };

  const person = safeGetPerson();

  // Get display name
  const getDisplayName = () => {
    try {
      return toName(person);
    } catch (_e) {
      return `${person.first_name} ${person.last_name}`;
    }
  };

  // Get initials for avatar
  const getInitials = () => {
    return getDisplayName()
      .split(" ")
      .map((name) => name[0])
      .join("");
  };

  return (
    <>
      <div className="flex flex-col gap-2 border-b border-[#27272a] bg-[#0f0f11] p-4">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#ffffff0d] text-base font-medium text-[#f8fafc]">
            <Avatar className="h-10 w-10">
              <AvatarImage src={person.photo_url ?? undefined} />
              <AvatarFallback>{getInitials()}</AvatarFallback>
            </Avatar>
          </div>
          <div>
            <div className="font-medium">{getDisplayName()}</div>
          </div>
        </div>

        <div className="mb-1 text-[1.1rem] font-semibold leading-[1.4] text-[#f8fafc]">
          {email.subject}
        </div>
        <div className="flex items-center gap-2 text-xs text-[#7f8694]">
          <span>To: </span>
          <span className="text-foreground">{"recipient@company.com"}</span>
        </div>
      </div>

      {loading ? <Loader position="relative" size={30} /> : null}
      <SecureEmailHtml
        html={email.body_html}
        className="custom-scrollbar flex-grow overflow-y-auto rounded-md bg-[#121214] p-6 text-[0.95rem] leading-[1.6] text-[#f8fafc] [&_a]:text-blue-400"
        fallback={
          <div className="p-6 text-zinc-400">
            Email content could not be displayed
          </div>
        }
      />
    </>
  );
};

export default EmailPreview;
