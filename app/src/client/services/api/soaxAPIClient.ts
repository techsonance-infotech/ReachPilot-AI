"use client";

import { AxiosError } from "axios";
import liApiClient from "./linkedinAPIClient";

// Types for API responses
export interface SoaxRegion {
    region?: string;
    region_code?: string;
}

export interface SoaxCity {
    city?: string;
    city_code?: string;
}

export interface SoaxISP {
    isp?: string;
    isp_code?: string;
}

export interface SoaxAPIResponse<T> {
    data: T[];
    count: number;
    message?: string;
}

export interface Country {
    name: string;
    iso2: string;
    iso3: string;
}

export interface CountriesResponse {
    data: Country[];
}

class SoaxAPIClient {
    constructor() {}

    /**
     * Extract error message from API response
     */
    private extractErrorMessage(
        error: unknown,
        fallbackMessage: string,
    ): string {
        const axiosError = error as AxiosError;
        const responseData = axiosError?.response?.data as
            | { message?: string; error?: string }
            | undefined;

        return (
            responseData?.message ||
            responseData?.error ||
            axiosError?.message ||
            fallbackMessage
        );
    }

    /**
     * Validate API response and handle empty data
     */
    private validateResponse<T>(
        response: SoaxAPIResponse<T>,
        entityName: string,
        context?: string,
    ): T[] {
        const contextText = context ? ` for the ${context}` : "";

        if (
            response.count === 0 ||
            !response.data ||
            response.data.length === 0
        ) {
            throw new Error(
                response.message || `No ${entityName} available${contextText}`,
            );
        }

        return response.data;
    }

    /**
     * Generic method to fetch location data with error handling
     */
    private async fetchLocationData<T>(
        endpoint: string,
        entityName: string,
        context?: string,
    ): Promise<T[]> {
        try {
            const response =
                await liApiClient.get<SoaxAPIResponse<T>>(endpoint);
            return this.validateResponse(response, entityName, context);
        } catch (error) {
            const errorMessage = this.extractErrorMessage(
                error,
                `Failed to fetch ${entityName}`,
            );
            throw new Error(errorMessage);
        }
    }

    /**
     * Get countries from LinkedIn API client
     */
    async getCountries(): Promise<Country[]> {
        try {
            const response = await liApiClient.get<CountriesResponse>(
                "v1/public/countries",
            );
            return response.data || [];
        } catch (error) {
            const errorMessage = this.extractErrorMessage(
                error,
                "Failed to fetch countries",
            );
            throw new Error(errorMessage);
        }
    }

    /**
     * Get regions for a specific country
     */
    async getRegions(countryIso: string): Promise<SoaxRegion[]> {
        return this.fetchLocationData<SoaxRegion>(
            `v1/public/regions?country=${countryIso}`,
            "regions",
            "selected country",
        );
    }

    /**
     * Get cities for a specific region
     */
    async getCities(countryIso: string, region: string): Promise<SoaxCity[]> {
        return this.fetchLocationData<SoaxCity>(
            `v1/public/cities?country=${countryIso}&region=${region}`,
            "cities",
            "specified region",
        );
    }

    /**
     * Get ISPs for a specific city
     */
    async getISPs(
        countryIso: string,
        region: string,
        city: string,
    ): Promise<SoaxISP[]> {
        return this.fetchLocationData<SoaxISP>(
            `v1/public/isps?country=${countryIso}&region=${region}&city=${city}`,
            "ISPs",
            "selected city",
        );
    }
}

// Export singleton instance
export const soaxAPIClient = new SoaxAPIClient();
export default soaxAPIClient;
