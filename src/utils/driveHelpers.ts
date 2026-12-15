export function escapeDriveQueryValue(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function buildDriveSearchQuery(
  searchQuery: string,
  bioWayOnly: boolean,
): string {
  const clauses: string[] = ['trashed = false'];
  if (bioWayOnly) {
    clauses.push("appProperties has { key='appSource' and value='bioway-3d-map' }");
  }
  const trimmed = searchQuery.trim();
  if (trimmed.length > 0) {
    const escaped = escapeDriveQueryValue(trimmed);
    clauses.push(`name contains '${escaped}'`);
  }
  return clauses.join(' and ');
}

export function formatDriveFileSize(sizeBytes?: string | number): string {
  if (sizeBytes === undefined || sizeBytes === null || sizeBytes === '') {
    return 'Google Docs';
  }
  const num = typeof sizeBytes === 'string' ? Number(sizeBytes) : sizeBytes;
  if (!Number.isFinite(num) || num < 0) return '-';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildStationNoteTitle(stationName: string, customTitle?: string): string {
  const cleanCustom = (customTitle ?? '').trim();
  if (cleanCustom) return cleanCustom;
  return `[ชีววิถี] บันทึกฐาน ${stationName}`;
}
