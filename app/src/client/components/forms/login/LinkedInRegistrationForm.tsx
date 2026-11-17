"use client";

import { Input } from "@/client/components/forms/components/Input";
import { Button } from "@/client/components/ui/button";
import { Formik, Form, FormikConfig } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useState, useEffect, useRef } from "react";
import { useSoaxLocation } from "@/client/hooks/useSoaxLocation";
import { clearDependentFields } from "@/client/utils/dropdownHelpers";
import { Search, ChevronDown } from "lucide-react";
import { RequiredIndicator } from "../components/RequiredIndicator";

const formValues = z.object({
  email: z.string().email({ message: "Invalid email" }),
  password: z.string().min(1, { message: "Password is required" }),
  locationData: z.object({
    country: z.string().min(1, { message: "Country is required" }),
    region: z.string().optional(),
    city: z.string().optional(),
    isp: z.string().optional(),
  }),
});

export type LinkedInRegistrationFormValues = z.infer<typeof formValues>;

const validationSchema = toFormikValidationSchema(formValues);

type Props = Omit<
  FormikConfig<LinkedInRegistrationFormValues>,
  "initialValues"
>;

// Reusable SearchableDropdown component
interface SearchableDropdownProps<T> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  disabled: boolean;
  loading: boolean;
  items: T[];
  placeholder: string;
  emptyMessage: string;
  error?: string | null;
  required?: boolean;
  searchPlaceholder: string;
  getItemLabel: (item: T) => string;
  getItemValue: (item: T) => string;
  getItemKey: (item: T) => string;
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  description?: string;
  showPriorityLabels?: boolean; // Whether to show Popular Countries/All Countries labels
}

const SearchableDropdown = <T,>({
  label,
  value,
  onValueChange,
  disabled,
  loading,
  items,
  placeholder,
  emptyMessage,
  error,
  required = false,
  searchPlaceholder,
  getItemLabel,
  getItemValue,
  getItemKey,
  isOpen,
  onToggle,
  description,
  showPriorityLabels = false,
}: SearchableDropdownProps<T>) => {
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onToggle(false);
        setSearch("");
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onToggle]);

  const filteredItems = items.filter((item) =>
    getItemLabel(item).toLowerCase().includes(search.toLowerCase()),
  );

  const handleItemSelect = (item: T) => {
    const itemValue = getItemValue(item);
    onValueChange(itemValue);
    onToggle(false);
    setSearch("");
  };

  const handleToggle = () => {
    if (!disabled) {
      onToggle(!isOpen);
      if (!isOpen) {
        setSearch("");
      }
    }
  };

  return (
    <div className="flex flex-col gap-2" ref={dropdownRef}>
      <label className="text-foreground text-sm font-medium">
        {label} {required && <RequiredIndicator />}
      </label>
      {description && (
        <p className="text-muted-foreground text-xs">{description}</p>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-md border border-zinc-600 bg-zinc-800 px-3 text-sm text-white ring-0 transition-all duration-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 hover:border-zinc-500 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
          <div className="flex items-center gap-2 truncate">
            {value || (loading ? "Loading..." : placeholder)}
          </div>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </button>

        {isOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 w-full rounded-md bg-zinc-900 p-2 shadow-lg ring-1 ring-zinc-700">
            {/* Search Box */}
            <div className="mb-2 flex h-8 w-full items-center gap-2 rounded bg-zinc-800 px-2 text-xs text-white ring-0 focus-within:ring-2 focus-within:ring-zinc-600">
              <Search className="h-4 w-4 text-zinc-500" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                autoFocus
              />
            </div>

            {/* Options */}
            <div className="max-h-[300px] overflow-y-auto">
              {filteredItems.length === 0 ? (
                <div className="text-muted-foreground px-2 py-1.5 text-sm">
                  {search ? "No results found" : emptyMessage}
                </div>
              ) : (
                <>
                  {/* Popular Countries Section - Only for Country Dropdown */}
                  {!search && showPriorityLabels && (
                    <>
                      <div className="mb-2 border-b border-zinc-700 px-2 py-1.5 text-xs font-medium text-zinc-400">
                        Popular Countries
                      </div>
                      {filteredItems
                        .filter((item) => {
                          // Use priority field: priority 1-500 = popular countries
                          const priority = (item as { priority?: number })
                            .priority;
                          return priority && priority <= 500;
                        })
                        .map((item) => {
                          const itemLabel = getItemLabel(item);
                          const itemValue = getItemValue(item);
                          const isSelected = value === itemValue;
                          return (
                            <button
                              key={getItemKey(item)}
                              type="button"
                              onClick={() => handleItemSelect(item)}
                              className={`flex w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm text-white hover:bg-zinc-700 ${
                                isSelected ? "bg-zinc-700" : ""
                              }`}>
                              <span className="text-xs text-blue-400">★</span>
                              {itemLabel}
                            </button>
                          );
                        })}
                      <div className="mb-2 mt-2 border-b border-zinc-700 px-2 py-1.5 text-xs font-medium text-zinc-400">
                        All Countries
                      </div>
                    </>
                  )}

                  {/* All Countries List */}
                  {filteredItems.map((item) => {
                    const itemLabel = getItemLabel(item);
                    const itemValue = getItemValue(item);
                    const isSelected = value === itemValue;

                    // Skip popular countries (priority 1-500) in the main list if no search is active and priority labels are shown
                    const priority = (item as { priority?: number }).priority;
                    if (
                      !search &&
                      showPriorityLabels &&
                      priority &&
                      priority <= 500
                    ) {
                      return null;
                    }

                    return (
                      <button
                        key={getItemKey(item)}
                        type="button"
                        onClick={() => handleItemSelect(item)}
                        className={`flex w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm text-white hover:bg-zinc-700 text-left ${
                          isSelected ? "bg-zinc-700" : ""
                        }`}>
                        {itemLabel}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        )}
      </div>
      {error && <span className="text-sm text-red-300">{error}</span>}
    </div>
  );
};

export const LinkedInRegistrationForm = (props: Props) => {
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const { countries, regions, cities, isps, loading, error } = useSoaxLocation({
    countryIso: selectedCountry,
    region: selectedRegion,
    city: selectedCity,
  });

  // Function to handle dropdown toggling - ensures only one is open at a time
  const handleDropdownToggle = (dropdownName: string, isOpen: boolean) => {
    if (isOpen) {
      setOpenDropdown(dropdownName);
    } else {
      setOpenDropdown(null);
    }
  };

  // Custom validation function to check only required fields
  const isFormValid = (values: LinkedInRegistrationFormValues) => {
    return (
      values.email.trim() !== "" &&
      values.password.trim() !== "" &&
      values.locationData.country.trim() !== ""
    );
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Formik
        validationSchema={validationSchema}
        initialValues={{
          email: "",
          password: "",
          locationData: {
            country: "",
            region: "",
            city: "",
            isp: "",
          },
        }}
        {...props}>
        {({ isSubmitting, values, setFieldValue }) => (
          <Form>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8">
              {/* Account Details Section */}
              <div className="mb-6">
                <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold text-white">
                  <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                  Account Details
                </h2>
                <p className="text-sm text-zinc-400">
                  Your LinkedIn login credentials
                </p>
              </div>

              <div className="mb-4 space-y-4">
                <Input
                  className="text-foreground bg-background h-auto px-4 py-3.5 leading-none h-10"
                  placeholder="john@gmail.com"
                  label="LinkedIn Email Address"
                  size="lg"
                  name="email"
                  autoFocus
                  required
                />

                <Input
                  className="text-foreground bg-background h-auto px-4 py-3.5 leading-none h-10"
                  placeholder="********"
                  label="Password"
                  size="lg"
                  name="password"
                  type="password"
                  required
                />
              </div>

              {/* Preferred Location Section */}
              <div className="mb-8">
                <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold text-white">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  Preferred Location
                </h2>
                <p className="text-sm text-zinc-400">
                  Your geographic location for better targeting
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  {/* Country Dropdown */}
                  <SearchableDropdown<(typeof countries)[0]>
                    label="Country"
                    value={
                      values.locationData.country
                        ? countries.find(
                            (c) =>
                              c.iso2.toLowerCase() ===
                              values.locationData.country,
                          )?.name || values.locationData.country
                        : ""
                    }
                    onValueChange={(value) => {
                      const country = countries.find((c) => c.name === value);
                      if (country) {
                        setFieldValue(
                          "locationData.country",
                          country.iso2.toLowerCase(),
                        );
                        setSelectedCountry(country.iso2.toLowerCase());
                        clearDependentFields(setFieldValue, [
                          "locationData.region",
                          "locationData.city",
                          "locationData.isp",
                        ]);
                        setSelectedRegion("");
                        setSelectedCity("");
                      }
                    }}
                    disabled={loading.countries}
                    loading={loading.countries}
                    items={countries}
                    placeholder="Select a country"
                    emptyMessage="No countries available"
                    error={error.countries}
                    required
                    searchPlaceholder="Search countries..."
                    getItemLabel={(country) => country.name}
                    getItemValue={(country) => country.name}
                    getItemKey={(country) => country.iso2}
                    isOpen={openDropdown === "country"}
                    onToggle={(isOpen) =>
                      handleDropdownToggle("country", isOpen)
                    }
                    description="Select the country where your LinkedIn account is registered."
                    showPriorityLabels={true}
                  />
                </div>

                <div>
                  {/* Region Dropdown */}
                  <SearchableDropdown<(typeof regions)[0]>
                    label="Region"
                    value={values.locationData.region || ""}
                    onValueChange={(value) => {
                      setFieldValue("locationData.region", value);
                      setSelectedRegion(value);
                      clearDependentFields(setFieldValue, [
                        "locationData.city",
                        "locationData.isp",
                      ]);
                      setSelectedCity("");
                    }}
                    disabled={!selectedCountry || loading.regions}
                    loading={loading.regions}
                    items={regions}
                    placeholder={
                      !selectedCountry
                        ? "Select a country first"
                        : regions.length === 0
                          ? "No regions available"
                          : "Select a region (optional)"
                    }
                    emptyMessage="No regions available for selected country"
                    error={error.regions}
                    searchPlaceholder="Search regions..."
                    getItemLabel={(region) =>
                      typeof region === "string" ? region : region.region || ""
                    }
                    getItemValue={(region) =>
                      typeof region === "string" ? region : region.region || ""
                    }
                    getItemKey={(region) =>
                      typeof region === "string" ? region : region.region || ""
                    }
                    isOpen={openDropdown === "region"}
                    onToggle={(isOpen) =>
                      handleDropdownToggle("region", isOpen)
                    }
                    description="Select the region within your selected country (optional)."
                  />
                </div>

                <div>
                  {/* City Dropdown */}
                  <SearchableDropdown<(typeof cities)[0]>
                    label="City"
                    value={values.locationData.city || ""}
                    onValueChange={(value) => {
                      setFieldValue("locationData.city", value);
                      setSelectedCity(value);
                      clearDependentFields(setFieldValue, ["locationData.isp"]);
                    }}
                    disabled={!selectedRegion || loading.cities}
                    loading={loading.cities}
                    items={cities}
                    placeholder={
                      !selectedRegion
                        ? "Select a region first"
                        : cities.length === 0
                          ? "No cities available"
                          : "Select a city (optional)"
                    }
                    emptyMessage="No cities available for selected region"
                    error={error.cities}
                    searchPlaceholder="Search cities..."
                    getItemLabel={(city) =>
                      typeof city === "string" ? city : city.city || ""
                    }
                    getItemValue={(city) =>
                      typeof city === "string" ? city : city.city || ""
                    }
                    getItemKey={(city) =>
                      typeof city === "string" ? city : city.city || ""
                    }
                    isOpen={openDropdown === "city"}
                    onToggle={(isOpen) => handleDropdownToggle("city", isOpen)}
                    description="Select the city within your selected region (optional)."
                  />
                </div>

                <div className="md:col-span-2">
                  {/* ISP Dropdown */}
                  <SearchableDropdown<(typeof isps)[0]>
                    label="ISP"
                    value={values.locationData.isp || ""}
                    onValueChange={(value) => {
                      setFieldValue("locationData.isp", value);
                    }}
                    disabled={!selectedCity || loading.isps}
                    loading={loading.isps}
                    items={isps}
                    placeholder={
                      !selectedCity
                        ? "Select a city first"
                        : isps.length === 0
                          ? "No ISPs available"
                          : "Select an ISP (optional)"
                    }
                    emptyMessage="No ISPs available for selected city"
                    error={error.isps}
                    searchPlaceholder="Search ISPs..."
                    getItemLabel={(isp) =>
                      typeof isp === "string" ? isp : isp.isp || ""
                    }
                    getItemValue={(isp) =>
                      typeof isp === "string" ? isp : isp.isp || ""
                    }
                    getItemKey={(isp) =>
                      typeof isp === "string" ? isp : isp.isp || ""
                    }
                    isOpen={openDropdown === "isp"}
                    onToggle={(isOpen) => handleDropdownToggle("isp", isOpen)}
                    description="Select the Internet Service Provider (ISP) for your selected city (optional)."
                  />
                </div>
              </div>

              <div className="mt-8 text-center">
                <Button
                  className="w-full rounded-md px-4 py-3.5 text-sm font-light text-white"
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!isFormValid(values)}>
                  Register
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
