"use client";

import { useState, useEffect, useCallback } from "react";
import {
    soaxAPIClient,
    SoaxRegion,
    SoaxCity,
    SoaxISP,
    Country,
} from "@/client/services/api/soaxAPIClient";

interface UseSoaxLocationProps {
    countryIso?: string;
    region?: string;
    city?: string;
}

interface UseSoaxLocationReturn {
    countries: Country[];
    regions: SoaxRegion[];
    cities: SoaxCity[];
    isps: SoaxISP[];
    loading: {
        countries: boolean;
        regions: boolean;
        cities: boolean;
        isps: boolean;
    };
    error: {
        countries: string | null;
        regions: string | null;
        cities: string | null;
        isps: string | null;
    };
    fetchCountries: () => Promise<void>;
    fetchRegions: (countryIso: string) => Promise<void>;
    fetchCities: (countryIso: string, region: string) => Promise<void>;
    fetchISPs: (
        countryIso: string,
        region: string,
        city: string,
    ) => Promise<void>;
    clearData: () => void;
}

type LocationType = "countries" | "regions" | "cities" | "isps";

export const useSoaxLocation = ({
    countryIso,
    region,
    city,
}: UseSoaxLocationProps): UseSoaxLocationReturn => {
    const [countries, setCountries] = useState<Country[]>([]);
    const [regions, setRegions] = useState<SoaxRegion[]>([]);
    const [cities, setCities] = useState<SoaxCity[]>([]);
    const [isps, setISPs] = useState<SoaxISP[]>([]);

    const [loading, setLoading] = useState({
        countries: false,
        regions: false,
        cities: false,
        isps: false,
    });

    const [error, setError] = useState({
        countries: null as string | null,
        regions: null as string | null,
        cities: null as string | null,
        isps: null as string | null,
    });

    // Generic function to handle loading states
    const setLoadingState = useCallback(
        (type: LocationType, isLoading: boolean) => {
            setLoading((prev) => ({ ...prev, [type]: isLoading }));
        },
        [],
    );

    // Generic function to handle error states
    const setErrorState = useCallback(
        (type: LocationType, errorMessage: string | null) => {
            setError((prev) => ({ ...prev, [type]: errorMessage }));
        },
        [],
    );

    // Generic function to handle data fetching with error handling
    const fetchData = useCallback(
        async <T>(
            type: LocationType,
            fetchFunction: () => Promise<T[]>,
            setDataFunction: (data: T[]) => void,
        ) => {
            setLoadingState(type, true);
            setErrorState(type, null);

            try {
                const data = await fetchFunction();
                setDataFunction(data);
            } catch (err) {
                setErrorState(
                    type,
                    err instanceof Error
                        ? err.message
                        : `Failed to fetch ${type}`,
                );
            } finally {
                setLoadingState(type, false);
            }
        },
        [setLoadingState, setErrorState],
    );

    const fetchCountries = useCallback(async () => {
        await fetchData(
            "countries",
            soaxAPIClient.getCountries.bind(soaxAPIClient),
            setCountries,
        );
    }, [fetchData]);

    const fetchRegions = useCallback(
        async (countryIso: string) => {
            if (!countryIso) {
                return;
            }

            await fetchData(
                "regions",
                () => soaxAPIClient.getRegions(countryIso),
                setRegions,
            );
        },
        [fetchData],
    );

    const fetchCities = useCallback(
        async (countryIso: string, region: string) => {
            if (!countryIso || !region) {
                return;
            }

            await fetchData(
                "cities",
                () => soaxAPIClient.getCities(countryIso, region),
                setCities,
            );
        },
        [fetchData],
    );

    const fetchISPs = useCallback(
        async (countryIso: string, region: string, city: string) => {
            if (!countryIso || !region || !city) {
                return;
            }

            await fetchData(
                "isps",
                () => soaxAPIClient.getISPs(countryIso, region, city),
                setISPs,
            );
        },
        [fetchData],
    );

    const clearData = useCallback(() => {
        setCountries([]);
        setRegions([]);
        setCities([]);
        setISPs([]);
        setError({ countries: null, regions: null, cities: null, isps: null });
    }, []);

    // Auto-fetch countries on mount
    useEffect(() => {
        fetchCountries();
    }, [fetchCountries]);

    // Auto-fetch regions when country changes
    useEffect(() => {
        if (countryIso) {
            // Clear regions first, then fetch new ones
            setRegions([]);
            fetchRegions(countryIso);
            // Clear dependent data when country changes
            setCities([]);
            setISPs([]);
        } else {
            // Clear regions if no country is selected
            setRegions([]);
        }
    }, [countryIso, fetchRegions]);

    // Auto-fetch cities when region changes
    useEffect(() => {
        if (countryIso && region) {
            fetchCities(countryIso, region);
            // Clear dependent data when region changes
            setISPs([]);
        }
    }, [countryIso, region, fetchCities]);

    // Auto-fetch ISPs when city changes
    useEffect(() => {
        if (countryIso && region && city) {
            fetchISPs(countryIso, region, city);
        }
    }, [countryIso, region, city, fetchISPs]);

    return {
        countries,
        regions,
        cities,
        isps,
        loading,
        error,
        fetchCountries,
        fetchRegions,
        fetchCities,
        fetchISPs,
        clearData,
    };
};
