export const normalizeDomainCsvData = (results: Papa.ParseResult<unknown>) => {
  const csvData = results.data as Record<string, unknown>[];

  if (results.meta.fields?.length === 1) {
    const fieldName = results.meta.fields[0];

    // If the field name is domain, return the csv data as is
    if (fieldName === "domain") {
      return csvData;
    }

    // Check if the value of first row is a domain
    // If it is, modify the csv data to have the domain as the key
    const firstRow = csvData[0] as Record<string, unknown>;
    if (firstRow[fieldName] === "domain") {
      return csvData.slice(1).map((row) => ({
        domain: row[fieldName],
      }));
    }
  }

  return csvData;
};
