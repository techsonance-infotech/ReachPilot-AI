import React, { useState, useEffect } from "react";
import EntityList from "../../salesforce/EntityList";
import { EntityTypes } from "../../../../types";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { hubspotApi } from "@/client/api/query-keys/hubspot";
import { useDebouncedCallback } from "use-debounce";

interface HubspotContactsListProps {
  searchQuery: string;
}

export const HubspotContactsList: React.FC<HubspotContactsListProps> = ({
  searchQuery,
}) => {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  });

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  const debouncedSearchHandler = useDebouncedCallback((value: string) => {
    setDebouncedSearch(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, 500);

  useEffect(() => {
    debouncedSearchHandler(searchQuery);
  }, [searchQuery, debouncedSearchHandler]);

  const { data: hubspotContacts, isLoading } = useQuery(
    hubspotApi.contacts(id, {
      page: pagination.pageIndex,
      pageSize: pagination.pageSize,
      search: debouncedSearch || undefined,
    }),
  );

  return (
    <EntityList
      pagination={pagination}
      setPagination={setPagination}
      data={hubspotContacts?.hubspotContacts || []}
      count={hubspotContacts?.count || 0}
      entityType={EntityTypes.HSContacts}
      isLoading={isLoading}
    />
  );
};
