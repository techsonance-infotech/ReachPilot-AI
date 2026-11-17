import {
    SoaxRegion,
    SoaxCity,
    SoaxISP,
} from "@/client/services/api/soaxAPIClient";

// Types for dropdown items
export interface DropdownItem {
    value: string;
    label: string;
    key: string;
}

// Helper function to extract dropdown items from API data
export const extractDropdownItems = (
    data: (string | SoaxRegion | SoaxCity | SoaxISP)[],
    valueKey: string,
    labelKey: string,
): DropdownItem[] => {
    return data.map((item, index) => {
        const value =
            typeof item === "string"
                ? item
                : (item as Record<string, string | undefined>)[valueKey] || "";
        const label =
            typeof item === "string"
                ? item
                : (item as Record<string, string | undefined>)[labelKey] || "";
        const key =
            typeof item === "string"
                ? item
                : (item as Record<string, string | undefined>)[valueKey] ||
                  `${valueKey}-${index}`;

        return { value, label, key };
    });
};

// Helper function to clear dependent form fields
export const clearDependentFields = (
    setFieldValue: (field: string, value: string) => void,
    fields: string[],
): void => {
    fields.forEach((field) => setFieldValue(field, ""));
};
