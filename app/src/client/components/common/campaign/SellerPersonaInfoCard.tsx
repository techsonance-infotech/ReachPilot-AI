import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../ui/accordion";
import { Badge } from "../../ui/badge";
import { PersonaTraitAccordion } from "@/client/components/common/campaign/PersonaTraitAccordion";
import sanitize from "sanitize-html";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { convertEmailLinksToHtmlLinks } from "@/common/utils/emails/convert";
import { AlertCircle, Check, Linkedin } from "lucide-react";
import Link from "next/link";
import { Button } from "../../ui/button";

type Props = {
  sellerPersona: SellerPersonaRowWithMailboxes;
};

export function SellerPersonaInfoCard({ sellerPersona }: Props) {
  const getDefaultAccordionValues = () => {
    const values: string[] = [];

    if (sellerPersona.responsibilities) {
      values.push("responsibilities");
    }
    if (sellerPersona.goals) {
      values.push("goals");
    }
    values.push("email-signature");

    if (sellerPersona.mailboxes.length > 0) {
      values.push("associated-mailboxes");
    }

    if ((sellerPersona?.linkedin_accounts || [])?.length > 0) {
      values.push("linkedin");
    }

    return values;
  };

  return (
    <div>
      <div className="mb-1 flex items-center justify-center gap-1.5">
        <h3 className="text-xl font-bold">{sellerPersona.name}</h3>
        <a
          href={sellerPersona.linkedin_url ?? ""}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center">
          <Linkedin className="h-4 w-4 text-white/70 transition-colors hover:text-white" />
        </a>
      </div>
      <p className="mb-4 text-sm text-zinc-400">{sellerPersona.company_name}</p>

      <Accordion
        type="multiple"
        defaultValue={getDefaultAccordionValues()}
        className="mt-5 w-full text-sm">
        {sellerPersona.responsibilities && (
          <PersonaTraitAccordion
            label="Responsibilities"
            items={sellerPersona.responsibilities ?? []}
            icon={Check}
            iconColor="text-green-500"
          />
        )}

        {sellerPersona.goals && (
          <PersonaTraitAccordion
            label="Goals"
            items={sellerPersona.goals ?? []}
            icon={AlertCircle}
            iconColor="text-amber-500"
          />
        )}

        <AccordionItem
          value="email-signature"
          className="mb-3 border-b border-b-zinc-800 pb-3">
          <AccordionTrigger className="flex items-center justify-between p-0 hover:no-underline">
            <span className="text-base font-semibold">Email Signature</span>
          </AccordionTrigger>
          <AccordionContent className="email-signature mt-2 rounded-md bg-zinc-900 p-3 text-start text-sm">
            <div
              className="whitespace-pre text-wrap [&_a]:underline"
              dangerouslySetInnerHTML={{
                __html: convertEmailLinksToHtmlLinks(
                  sanitize(sellerPersona.signature_html),
                ),
              }}
            />
          </AccordionContent>
        </AccordionItem>

        {sellerPersona.mailboxes.length > 0 && (
          <AccordionItem
            value="associated-mailboxes"
            className="mb-3 border-b border-b-zinc-800 pb-3">
            <AccordionTrigger className="flex items-center justify-between p-0">
              <span className="text-base font-semibold">
                Associated Mailboxes
              </span>
            </AccordionTrigger>
            <AccordionContent className="py-2">
              <div className="flex flex-wrap gap-2">
                {sellerPersona.mailboxes.slice(0, 3).map((mailbox) => (
                  <Badge
                    key={`mailbox-${sellerPersona.id}-${mailbox.id}`}
                    variant="secondary"
                    className="rounded-full bg-zinc-800 px-2.5 py-1 font-medium lowercase text-[#f8fafc] hover:bg-zinc-700">
                    {mailbox.email}
                  </Badge>
                ))}
                {sellerPersona.mailboxes.length > 3 && (
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-zinc-700/50 px-2.5 py-1 font-medium text-zinc-400">
                    +{sellerPersona.mailboxes.length - 3} more
                  </Badge>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {sellerPersona.linkedin_accounts?.length !== 0 && (
          <AccordionItem value="linkedin" className="border-0">
            <AccordionTrigger className="p-0 hover:no-underline">
              <span className="text-base font-semibold">
                Associated LinkedIn accounts
              </span>
            </AccordionTrigger>
            <AccordionContent className="p-0">
              {sellerPersona.linkedin_accounts?.map((linkedinAcc, ind) => {
                return (
                  <Link
                    key={ind}
                    className="mt-2 block w-full"
                    href={linkedinAcc.linkedin_url}
                    target="_blank"
                    rel="noreferrer">
                    <Button className="flex h-auto w-full flex-1 items-center justify-start gap-2 truncate border-0 bg-zinc-800/50 p-2 text-[13px] text-xs text-blue-400 hover:bg-gray-700 hover:bg-zinc-800/50 hover:underline">
                      <Linkedin width={22} height={22} />
                      {linkedinAcc.email}
                    </Button>
                  </Link>
                );
              })}
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  );
}
