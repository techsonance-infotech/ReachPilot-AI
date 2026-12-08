"use client";

import {
  createColumnHelper,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import React, { useEffect, useMemo, useState } from "react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Pagination from "../salesforce/Pagination";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { Table } from "@/client/components/common/Table";
import { ContactRow } from "@reachpilot-ai/db";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";

const campaignContactColumnHelper = createColumnHelper<Partial<ContactRow>>();

// Predefined set of columns for campaign contacts
const DEFAULT_COLUMNS = [
  {
    key: "first_name",
    displayName: "First Name",
    size: 1,
  },
  {
    key: "last_name",
    displayName: "Last Name",
    size: 1,
  },
  {
    key: "email",
    displayName: "Email",
    size: 2,
  },
  {
    key: "linkedin_url",
    displayName: "LinkedIn URL",
    size: 3,
  },
  {
    key: "phone_number",
    displayName: "Phone",
    size: 2,
  },
  {
    key: "company_name",
    displayName: "Company",
    size: 2,
  },
  {
    key: "title",
    displayName: "Job Title",
    size: 2,
  },
  {
    key: "country",
    displayName: "Country",
    size: 1,
  },
];

export default function CampaignCsvView({
  searchQuery,
  emailStep,
}: {
  searchQuery: string;
  emailStep?: string;
}) {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const searchParam = useSearchParams();
  const pathname = usePathname();
  const _campaignType = searchParam?.get("campaignType");

  const searchParams = {
    type: searchParam?.get("type"),
    name: searchParam?.get("name"),
    statements: searchParam?.get("statements") || "All",
  };

  const { data: currentCampaign } = useQuery({
    ...campaignApi.single(id),
    enabled: !!id,
  });

  // Remove direct window access
  const [url, setUrl] = useState<URL | null>(null);

  // Initialize URL in useEffect to ensure it only runs on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(new URL(window.location.href));
    }
  }, []);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  });

  // Determine if campaign is actually a LinkedIn campaign based on database type
  const isLinkedInCampaign = useMemo(() => {
    if (!currentCampaign) {
      return false;
    }

    return isLinkedInCampaignType(currentCampaign.type);
  }, [currentCampaign]);

  const { data: campaignContactsData, isLoading: isCampaignContactsLoading } =
    useQuery({
      ...campaignApi.single(id)._ctx.filteredContacts({
        filter: searchParam?.get("statements") || "All",
        page: pagination.pageIndex,
        pageSize: pagination.pageSize,
        sequence: emailStep,
      }),
      enabled: !isLinkedInCampaign,
    });

  const { data: linkedInCampaign, isLoading: isLinkedInCampaignLoading } =
    useQuery({
      ...linkedinApi.getCampaignById(id),
      enabled: isLinkedInCampaign,
    });

  const linkedInCampaignObjectId = linkedInCampaign?.campaign?.campaign?._id;

  const { data: linkedInProspectsData, isLoading: isLinkedInProspectsLoading } =
    useQuery({
      ...linkedinApi.getProspectsByStatus(linkedInCampaignObjectId!, {
        page: pagination.pageIndex,
        pageSize: pagination.pageSize,
        status: searchParam?.get("statements") || "All",
      }),
      enabled: isLinkedInCampaign && !!linkedInCampaignObjectId,
    });

  const campaignContacts = useMemo(() => {
    if (isLinkedInCampaign) {
      if (!linkedInProspectsData) {
        return { contacts: [], count: 0 };
      }
      return {
        contacts: linkedInProspectsData.prospects.map(
          (prospect) =>
            ({
              first_name: prospect.prospectFirstName,
              last_name: prospect.prospectLastName,
              linkedin_url: prospect.linkedInUrl,
              company_name: prospect.company,
              title: prospect.title,
              country: prospect.location,
            }) as Partial<ContactRow>,
        ),
        count: linkedInProspectsData.totalCount,
      };
    }
    return campaignContactsData || { contacts: [], count: 0 };
  }, [isLinkedInCampaign, linkedInProspectsData, campaignContactsData]);

  const isLoading =
    isCampaignContactsLoading ||
    isLinkedInCampaignLoading ||
    isLinkedInProspectsLoading;

  const filteredContacts = useMemo(() => {
    if (!campaignContacts || campaignContacts.contacts.length === 0) {
      return [];
    }
    if (!searchQuery) {
      return campaignContacts.contacts;
    }
    const contactsList = campaignContacts.contacts;
    const filteredContacts = contactsList.filter((contact) => {
      const trimmedQuery = searchQuery.trim().toLowerCase();
      if (trimmedQuery === "") {
        return true;
      }

      return Object.entries(contact).some(([_, value]) => {
        if (value === null || value === undefined) {
          return false;
        }

        return String(value).toLowerCase().startsWith(trimmedQuery);
      });
    });
    return filteredContacts;
  }, [campaignContacts, searchQuery]);

  // Generate table columns from our predefined list
  const tableColumns = useMemo(() => {
    return DEFAULT_COLUMNS.map((column) => {
      return campaignContactColumnHelper.accessor(
        column.key as keyof Partial<ContactRow>,
        {
          size: column.size,
          header: () => (
            <h2 className="text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
              {column.displayName}
            </h2>
          ),
          cell: (row) => {
            // Explicitly cast the value to string to avoid ReactNode type issues
            const value = row.getValue();
            const displayValue =
              value !== null && value !== undefined ? String(value) : "";

            return (
              <p className="block w-full truncate text-sm text-white">
                {displayValue}
              </p>
            );
          },
        },
      );
    });
  }, []);

  const table = useReactTable({
    columns: tableColumns,
    data: filteredContacts || [],
    manualPagination: true,
    rowCount: campaignContacts?.count,
    state: {
      pagination,
    },
    getCoreRowModel: getCoreRowModel(),
  });

  useEffect(() => {
    if (!url || !pathname) {
      return;
    }

    url.pathname = pathname;

    const urlSearchParams = new URLSearchParams(url.search);
    Object.entries(searchParams).forEach(([key, value]) => {
      urlSearchParams.set(key, value as string);
    });

    // Add email parameter if present
    if (emailStep) {
      urlSearchParams.set("sequence", emailStep);
    }

    router.replace(
      `${url.pathname}?${urlSearchParams.toString()}&page=${pagination.pageIndex}&page_size=${pagination.pageSize}`,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination, url, emailStep]);

  const totalRows = campaignContacts?.count || 0;

  return (
    <div className="flex min-h-[80vh] w-full flex-col">
      <div className="w-full">
        <Table table={table} isLoading={isLoading} className="rounded-lg" />
      </div>
      <div className="w-full">
        <Pagination
          currentPage={pagination.pageIndex + 1}
          totalPages={table.getPageCount()}
          onPageChange={(pageNumber) => {
            setPagination((prev) => {
              return {
                ...prev,
                pageIndex: pageNumber - 1,
              };
            });
          }}
          pageSize={pagination.pageSize}
          totalRecords={totalRows}
        />
      </div>
    </div>
  );
}
