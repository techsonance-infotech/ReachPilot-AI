import { ReactNode, useEffect, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { Search, Mail } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/client/utils/cn";
import { Spinner } from "../ui/spinner";

type Filter = {
  id: string;
  label: string;
  type?: string;
};

export type ListSectionId =
  | "CONTACT"
  | "LINKEDIN"
  | "DOMAIN"
  | "SALESFORCE"
  | "HUBSPOT"
  | "CAMPAIGN"
  | "VISITOR";

export type Section = {
  title: string;
  noLists: string;
  addListButton: string;
  addListHref: string;
  hideAddListButton?: boolean;
  filters: Filter[];
  dbKey: ListSectionId;
  icon: ReactNode;
  isLoading: boolean;
};

type CollapsibleFilterProps = {
  sections: Section[];
};

function CollapsibleFilter({ sections }: CollapsibleFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const listId = params?.id as string;
  const listType = searchParams?.get("type") as ListSectionId;

  const [sectionSearchQuery, setSectionSearchQuery] = useState<
    Record<ListSectionId, string>
  >({
    CONTACT: "",
    LINKEDIN: "",
    DOMAIN: "",
    SALESFORCE: "",
    HUBSPOT: "",
    CAMPAIGN: "",
    VISITOR: "",
  });

  const [openIndex, setOpenIndex] = useState([-1]);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    switch (listType) {
      case "CONTACT":
        setOpenIndex([0]);
        setSelectedFilters({
          lead_id: listId,
        });
        break;
      case "LINKEDIN":
        setOpenIndex([1]);
        setSelectedFilters({
          lead_id: listId,
        });
        break;
      case "DOMAIN":
        setOpenIndex([2]);
        setSelectedFilters({
          domain_id: listId,
        });
        break;
      case "VISITOR":
        setOpenIndex([3]);
        setSelectedFilters({
          visitor_list_id: listId,
        });
        break;
      case "SALESFORCE":
        setOpenIndex([4]);
        setSelectedFilters({
          sf_id: listId,
        });
        break;
      case "HUBSPOT":
        setOpenIndex([5]);
        setSelectedFilters({
          hb_id: listId,
        });
        break;
      case "CAMPAIGN":
        setOpenIndex([6]);
        setSelectedFilters({
          campaign_id: listId,
        });
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleItemClick = (dbKey: ListSectionId, value: Filter) => {
    router.push(
      `/lists/${value.id}?type=${dbKey}&name=${value.label}&campaignType=${value?.type}`,
    );

    setSelectedFilters(() => {
      return {
        [dbKey]: value.id,
      };
    });
  };

  const handleSearchChange = (dbKey: ListSectionId, value: string) => {
    setSectionSearchQuery((prev) => ({
      ...prev,
      [dbKey]: value,
    }));
  };

  const handleAccordionChange = (index: string | string[]) => {
    const newlyOpenedIndexes = Array.isArray(index)
      ? index.filter((idx) => !openIndex.includes(Number(idx)))
      : [index];

    setOpenIndex(newlyOpenedIndexes.map(Number));

    newlyOpenedIndexes.forEach((sectionIndex: string) => {
      const section = sections[Number(sectionIndex)];
      if (section && section.filters.length > 0 && !section.isLoading) {
        const firstItem = section.filters[0];
        if (!selectedFilters[section.dbKey]) {
          handleItemClick(section.dbKey, firstItem);
        }
      }
    });
  };

  return (
    <div className="h-[calc(100svh-89px)] w-full basis-1/6 space-y-2">
      <Accordion
        type="multiple"
        className="mt-0"
        value={openIndex.map(String)}
        onValueChange={handleAccordionChange}>
        {sections.map((section, index) => {
          const filteredItems = section.filters.filter((filter) =>
            filter.label
              .toLowerCase()
              .includes(sectionSearchQuery[section.dbKey].toLowerCase()),
          );
          const isItemOpen = openIndex ? openIndex.includes(index) : false;

          return (
            <AccordionItem
              value={index.toString()}
              key={section.title}
              className="border-0">
              <AccordionTrigger
                className={`group flex w-full justify-between px-4 py-4 text-base font-semibold text-gray-200 transition hover:no-underline focus:outline-none`}>
                <div className="flex items-center gap-3">
                  <span
                    className={`${isItemOpen ? "text-white" : "text-zinc-500"} [&>svg]:h-4 [&>svg]:w-4`}>
                    {section.icon}
                  </span>
                  <h2
                    className={`text-sm font-normal ${isItemOpen ? "text-white" : "text-zinc-400"}`}>
                    {section.title}
                  </h2>
                </div>
              </AccordionTrigger>

              <AccordionContent className="bg-zinc-900/50 px-4">
                {section.isLoading ? (
                  <div className="mt-10 flex items-center justify-center">
                    <Spinner />
                  </div>
                ) : (
                  <div>
                    <div className="flex h-8 w-full items-center gap-2 rounded-lg bg-[#1C1C1C] py-1 pl-2 pr-1 ring-0 transition focus-within:ring-2 focus-within:ring-zinc-700">
                      <Search className="h-4 w-4 text-zinc-600" />
                      <input
                        placeholder="Search"
                        value={sectionSearchQuery[section.dbKey]}
                        onChange={(e) =>
                          handleSearchChange(section.dbKey, e.target.value)
                        }
                        className="h-full flex-1 bg-[#1C1C1C] bg-transparent text-sm outline-none placeholder:text-zinc-500"
                      />
                    </div>

                    {filteredItems.length === 0 ? (
                      <div className="flex flex-col items-center justify-center">
                        <p className="my-3 mt-8 text-center text-sm text-zinc-500">
                          {section.noLists}
                        </p>
                        {(section.hideAddListButton === undefined ||
                          section.hideAddListButton === false) && (
                          <a
                            href={section.addListHref}
                            className={`mx-auto rounded-md border bg-[#006239] px-8 py-2 text-sm font-medium text-white hover:bg-[#005030]`}>
                            {section.addListButton}
                          </a>
                        )}
                      </div>
                    ) : (
                      <ul className="max-h-[230px] overflow-auto">
                        {filteredItems.map((item, index) => {
                          const isItemSelected =
                            selectedFilters[section.dbKey] === item.id ||
                            (listId === item.id && section.dbKey === listType);
                          const isFirstItem = index === 0;

                          return (
                            <li
                              key={`${section.title}-${item.label}`}
                              className={cn(
                                "mt-2 flex cursor-pointer items-center gap-3 rounded-lg px-1 py-2 before:w-0",
                                isFirstItem && "border-b border-gray-900",
                                isItemSelected
                                  ? "bg-zinc-800 text-white shadow-lg shadow-black/20"
                                  : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300",
                              )}
                              onClick={() =>
                                handleItemClick(section.dbKey, item)
                              }>
                              <Mail className="h-4 w-4" />
                              <p className="flex-1">
                                {item.label.length > 30
                                  ? `${item.label.slice(0, 30)}...`
                                  : item.label}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}

export default CollapsibleFilter;
