import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/client/components/ui/accordion";
import { Check } from "lucide-react";

type PersonaTraitAccordionProps = {
  items: string[] | string;
  label: string;
  icon?: React.ElementType;
  iconColor?: string;
};

export function PersonaTraitAccordion({
  items,
  label,
  icon: Icon,
  iconColor,
}: PersonaTraitAccordionProps) {
  return (
    <div className="relative flex flex-row items-center">
      <Accordion type="multiple" defaultValue={[label]} className="w-full">
        <AccordionItem
          value={label}
          className="mb-3 border-b border-b-zinc-800 pb-3">
          <AccordionTrigger className="flex items-center justify-between p-0 hover:no-underline">
            <span className="text-base font-semibold">{label}</span>
          </AccordionTrigger>
          <AccordionContent className="scrollbar-thin scrollbar-track-gray-300 scrollbar-thumb-gray-500 mt-2 max-h-[250px] overflow-y-auto pb-0 text-left">
            {Array.isArray(items) ? (
              <ul className="space-y-1.5">
                {items.map((item, index) =>
                  item ? (
                    <li
                      key={`${label}-${index}`}
                      className="flex items-center text-zinc-300">
                      {Icon ? (
                        <Icon
                          className={`mr-2 inline h-4 min-w-4 ${iconColor}`}
                        />
                      ) : (
                        <Check className="mr-2 inline h-4 min-w-4" />
                      )}

                      {item}
                    </li>
                  ) : null,
                )}
              </ul>
            ) : (
              items
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
