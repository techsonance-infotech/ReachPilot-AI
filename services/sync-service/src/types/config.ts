export type HubspotApiListMember = {
    recordId: string;
    membershipTimestamp: string;
};

export type Member = {
    id: string;
    listId: number;
    properties: Record<string, string | null>;
};
