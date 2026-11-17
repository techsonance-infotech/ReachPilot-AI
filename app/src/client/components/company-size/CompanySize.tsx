import React from "react";

interface CompanySizeProps {
  size: string;
}

export const CompanySize: React.FC<CompanySizeProps> = ({ size }) => {
  // Map the raw company size value to a formatted display string
  const getFormattedSize = (size: string): string => {
    // For values in the format "min,max"
    if (size.includes(",")) {
      const [min, max] = size.split(",");
      if (min && max) {
        if (min === "1" && max === "10") {
          return "1-10 employees";
        }
        if (min === "11" && max === "50") {
          return "11-50 employees";
        }
        if (min === "51" && max === "100") {
          return "51-100 employees";
        }
        if (min === "101" && max === "250") {
          return "101-250 employees";
        }
        if (min === "251" && max === "500") {
          return "251-500 employees";
        }
        if (min === "501" && max === "1000") {
          return "501-1,000 employees";
        }
        if (min === "1001" && max === "5000") {
          return "1,001-5,000 employees";
        }
        if (min === "5001" && max === "10000") {
          return "5,001-10,000 employees";
        }
        if (min === "10001" && max === "50000") {
          return "10,001+ employees";
        }
        return `${min}-${max} employees`;
      }
    }

    // Fallback mappings for backward compatibility
    const sizeMap: Record<string, string> = {
      // Database enum values
      "1-10": "1-10 employees",
      "11-50": "11-50 employees",
      "51-100": "51-100 employees",
      "101-500": "101-500 employees",
      "501-1000": "501-1,000 employees",
      "1001-5000": "1,001-5,000 employees",
      "5000+": "5,000+ employees",

      // Old UI form values (for backward compatibility)
      self_employed: "Self Employed",
      "1_to_10": "1-10 employees",
      "11_to_50": "11-50 employees",
      "51_to_200": "51-200 employees",
      "201_to_500": "201-500 employees",
      "501_to_1000": "501-1,000 employees",
      "1001_to_5000": "1,001-5,000 employees",
      "5001_to_10000": "5,001-10,000 employees",
      "10001_plus": "10,001+ employees",
    };

    return sizeMap[size] || size;
  };

  return <span>{getFormattedSize(size)}</span>;
};
