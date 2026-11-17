import countriesWithTimezones from "./countries_with_timezones";

const UNITED_STATES = {
    IsoAlpha3: "USA",
    TimeZones: [
        "America/New_York",
        "America/Detroit",
        "America/Kentucky/Louisville",
        "America/Kentucky/Monticello",
        "America/Indiana/Indianapolis",
        "America/Indiana/Vincennes",
        "America/Indiana/Winamac",
        "America/Indiana/Marengo",
        "America/Indiana/Petersburg",
        "America/Indiana/Vevay",
        "America/Chicago",
        "America/Indiana/Tell_City",
        "America/Indiana/Knox",
        "America/Menominee",
        "America/North_Dakota/Center",
        "America/North_Dakota/New_Salem",
        "America/North_Dakota/Beulah",
        "America/Denver",
        "America/Boise",
        "America/Phoenix",
        "America/Los_Angeles",
        "America/Anchorage",
        "America/Juneau",
        "America/Sitka",
        "America/Metlakatla",
        "America/Yakutat",
        "America/Nome",
        "America/Adak",
        "Pacific/Honolulu",
    ],
    WindowsTimeZones: [
        {
            Id: "Eastern Standard Time",
            Name: "(UTC-05:00) Eastern Time (US & Canada)",
        },
        { Id: "US Eastern Standard Time", Name: "(UTC-05:00) Indiana (East)" },
        {
            Id: "Central Standard Time",
            Name: "(UTC-06:00) Central Time (US & Canada)",
        },
        {
            Id: "Mountain Standard Time",
            Name: "(UTC-07:00) Mountain Time (US & Canada)",
        },
        { Id: "US Mountain Standard Time", Name: "(UTC-07:00) Arizona" },
        {
            Id: "Pacific Standard Time",
            Name: "(UTC-08:00) Pacific Time (US & Canada)",
        },
        { Id: "Alaskan Standard Time", Name: "(UTC-09:00) Alaska" },
        { Id: "Hawaiian Standard Time", Name: "(UTC-10:00) Hawaii" },
    ],
    CountryName: "United States",
    IsoAlpha2: "US",
};

export function findApproximateTimezone(
    countries: (string | null | undefined)[],
    states?: (string | null | undefined)[],
    cities?: (string | null | undefined)[],
): string {
    let foundCountry: (typeof countriesWithTimezones)[0] | null = null;
    while (!foundCountry && countries.length > 0) {
        const country = countries.shift();

        if (typeof country !== "string") {
            continue;
        }

        const lowerCountry = country.toLowerCase();
        foundCountry =
            countriesWithTimezones.find((c) => {
                return (
                    c.CountryName.toLowerCase() === lowerCountry ||
                    c.IsoAlpha3.toLowerCase() === lowerCountry ||
                    c.IsoAlpha2.toLowerCase() === lowerCountry ||
                    c.WindowsTimeZones.some((tz) =>
                        tz.Id.toLowerCase().includes(lowerCountry),
                    )
                );
            }) ?? null;
    }

    foundCountry = foundCountry ?? UNITED_STATES;

    if (foundCountry.CountryName === "United States") {
        if (Array.isArray(cities) && cities.length > 0) {
            cities = cities
                .map((c) => c?.replace(/\s+/g, "_").toLowerCase() ?? null)
                .filter((c) => c !== null);

            const foundCityTz = foundCountry.TimeZones.find((c) =>
                cities?.includes(c.toLowerCase()),
            );

            if (typeof foundCityTz === "string") {
                return foundCityTz;
            }
        }

        if (Array.isArray(states) && states.length > 0) {
            states = states
                .map((s) => s?.replace(/\s+/g, "_").toLowerCase() ?? null)
                .filter((s) => s !== null);

            const foundStateTz = foundCountry.TimeZones.find((s) =>
                states?.includes(s.toLowerCase()),
            );

            if (typeof foundStateTz === "string") {
                return foundStateTz;
            }
        }
    } else {
        return foundCountry.TimeZones[0];
    }

    return "America/New_York";
}
