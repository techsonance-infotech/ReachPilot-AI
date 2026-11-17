import React, { useState, useEffect } from "react";
import EntityList from "../../salesforce/EntityList";
import { EntityTypes } from "../../../../types";
import { salesforceApi } from "@/client/api/query-keys/salesforce";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

interface SalesforceCampaignMembersListProps {
  searchQuery: string;
}

export function SalesforceCampaignMembersList({
  searchQuery,
}: SalesforceCampaignMembersListProps) {
  const params = useParams<{ id: string }>();

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  const debouncedSearchHandler = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, 500);

  useEffect(() => {
    debouncedSearchHandler(searchQuery);
  }, [searchQuery, debouncedSearchHandler]);

  const { data: campaignMembers, isLoading } = useQuery(
    salesforceApi.campaignMembers(params?.id ?? "", {
      page: pagination.pageIndex,
      pageSize: pagination.pageSize,
      search: debouncedSearch || undefined,
    }),
  );

  return (
    <EntityList
      pagination={pagination}
      setPagination={setPagination}
      data={campaignMembers?.campaignMembers || []}
      count={campaignMembers?.count || 0}
      isLoading={isLoading}
      entityType={EntityTypes.CampaignMembers}
    />
  );
}
