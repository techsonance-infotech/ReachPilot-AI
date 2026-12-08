import apiClient from "@/client/services/api";
import { HubspotContactListRowWithCount } from "@/common/models/api/hubspotContactLists/relationships";
import { HubspotAuthRow, HubspotContactsWithPageCount } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const hubspotApi = createQueryKeys("hubspot", {
    auth: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<HubspotAuthRow | null>("/hubspot");
        },
    },

    contactLists: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<HubspotContactListRowWithCount[]>(
                "/hubspot/contact-lists",
            );
        },
    },

    contacts: (hubspotListId, { page, pageSize, search }) => ({
        queryKey: [hubspotListId, page, search],
        queryFn: function () {
            return apiClient.get<HubspotContactsWithPageCount>(
                `/hubspot/contact-lists/${hubspotListId}/contacts`,
                {
                    params: {
                        page,
                        page_size: pageSize,
                        search,
                    },
                },
            );
        },
    }),
});
