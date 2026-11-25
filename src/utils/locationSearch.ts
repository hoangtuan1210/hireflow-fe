const normalizeLocation = (value: string) => value
  .toLocaleLowerCase('vi')
  .normalize('NFD')
  .replace(/\p{Diacritic}/gu, '')
  .replace(/đ/g, 'd')
  .replace(/\b(?:thanh pho|tinh|tp|phuong|xa)\b\.?/g, ' ')
  .replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const LOCATION_ALIASES: Record<string, string[]> = {
  'ho chi minh': ['hcm', 'hcmc', 'tphcm'],
  'ha noi': ['hanoi'],
  'da nang': ['danang'],
};

export const matchesLocationSearch = (jobLocation?: string, searchLocation?: string) => {
  const searchParts = searchLocation?.split(',').map(normalizeLocation).filter(Boolean) ?? [];
  if (searchParts.length === 0) return true;
  if (!jobLocation) return false;

  const normalizedJobLocation = normalizeLocation(jobLocation);
  return searchParts.every((part) => (
    [part, ...(LOCATION_ALIASES[part] ?? [])].some((alias) => normalizedJobLocation.includes(alias))
  ));
};
