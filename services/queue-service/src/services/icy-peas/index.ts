import config from "@/config";
import axios from "axios";
import log from "@/utils/log";
import {
    IcyPeasBulkSearchRequest,
    IcyPeasBulkSearchResponse,
    IcyPeasFetchResultsRequest,
    IcyPeasFetchResultsResponse,
} from "@/services/icy-peas/types";

const icyPeasClient = axios.create({
    baseURL: "https://app.icypeas.com/api",
    headers: {
        "Content-Type": "application/json",
        Authorization: config.icyPeas.API_KEY,
    },
});

export async function getBatchEmails(
    payload: IcyPeasBulkSearchRequest,
): Promise<IcyPeasBulkSearchResponse> {
    try {
        const { data } = await icyPeasClient.post<IcyPeasBulkSearchResponse>(
            "/bulk-search",
            payload,
        );
        return data;
    } catch (error) {
        log.error("Error getting batch emails from IcyPeas", {
            error,
            payload,
        });
        throw new Error("Error getting batch emails from IcyPeas");
    }
}

export async function fetchSearchResults(
    payload: IcyPeasFetchResultsRequest,
): Promise<IcyPeasFetchResultsResponse> {
    try {
        const { data } = await icyPeasClient.post<IcyPeasFetchResultsResponse>(
            "/bulk-single-searchs/read",
            payload,
        );
        return data;
    } catch (error) {
        log.error("Error fetching search results from IcyPeas", {
            error,
            payload,
        });
        throw error;
    }
}
