export const formatFileSize = (
  sizeInKB: number,
  useDecimals: boolean = true,
): string => {
  if (sizeInKB >= 1024) {
    const sizeInMB = sizeInKB / 1024;
    return useDecimals
      ? `${sizeInMB.toFixed(1)}MB`
      : `${Math.round(sizeInMB)}MB`;
  }
  return `${Math.round(sizeInKB)}KB`;
};
