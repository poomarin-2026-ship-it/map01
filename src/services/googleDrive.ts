import { buildDriveSearchQuery } from '../utils/driveHelpers';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
  appProperties?: Record<string, string>;
}

export class DriveAuthError extends Error {
  constructor(message = 'Session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

async function handleDriveResponse(res: Response): Promise<Response> {
  if (res.status === 401) {
    throw new DriveAuthError('สิทธิ์การเข้าถึง Google Drive หมดอายุ กรุณาเข้าสู่ระบบใหม่');
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Google Drive API error (${res.status}): ${text || res.statusText}`);
  }
  return res;
}

export async function listDriveFiles(
  accessToken: string,
  searchQuery: string,
  bioWayOnly: boolean,
): Promise<DriveFileItem[]> {
  const q = buildDriveSearchQuery(searchQuery, bioWayOnly);
  const params = new URLSearchParams({
    q,
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields:
      'files(id,name,mimeType,modifiedTime,size,webViewLink,appProperties)',
  });

  const res = await handleDriveResponse(
    await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }),
  );

  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function createDriveStationNote(
  accessToken: string,
  title: string,
  content: string,
  stationId: string,
  stationName: string,
): Promise<DriveFileItem> {
  const metadata = {
    name: title,
    mimeType: 'application/vnd.google-apps.document',
    description: `บันทึกการเรียนรู้ฐาน ${stationName} จากแผนที่ชีววิถี 3 มิติ`,
    appProperties: {
      appSource: 'bioway-3d-map',
      stationId,
      stationName,
    },
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' }),
  );
  form.append('file', new Blob([content], { type: 'text/plain;charset=utf-8' }));

  const params = new URLSearchParams({
    uploadType: 'multipart',
    fields: 'id,name,mimeType,modifiedTime,size,webViewLink,appProperties',
  });

  const res = await handleDriveResponse(
    await fetch(
      `https://www.googleapis.com/upload/drive/v3/files?${params.toString()}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: form,
      },
    ),
  );

  return (await res.json()) as DriveFileItem;
}

export async function uploadFileToDrive(
  accessToken: string,
  file: File,
  stationId?: string,
  stationName?: string,
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: file.name,
  };
  if (stationId) {
    metadata.appProperties = {
      appSource: 'bioway-3d-map',
      stationId,
      stationName: stationName ?? '',
    };
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' }),
  );
  form.append('file', file);

  const params = new URLSearchParams({
    uploadType: 'multipart',
    fields: 'id,name,mimeType,modifiedTime,size,webViewLink,appProperties',
  });

  const res = await handleDriveResponse(
    await fetch(
      `https://www.googleapis.com/upload/drive/v3/files?${params.toString()}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: form,
      },
    ),
  );

  return (await res.json()) as DriveFileItem;
}

export async function readDriveTextContent(
  accessToken: string,
  fileId: string,
  mimeType: string,
): Promise<string> {
  const isGoogleDoc = mimeType === 'application/vnd.google-apps.document';
  const url = isGoogleDoc
    ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?mimeType=text/plain`
    : `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`;

  const res = await handleDriveResponse(
    await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }),
  );

  return await res.text();
}

export async function updateDriveTextFile(
  accessToken: string,
  fileId: string,
  name: string,
  content: string,
): Promise<DriveFileItem> {
  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify({ name })], { type: 'application/json' }),
  );
  form.append('file', new Blob([content], { type: 'text/plain;charset=utf-8' }));

  const params = new URLSearchParams({
    uploadType: 'multipart',
    fields: 'id,name,mimeType,modifiedTime,size,webViewLink,appProperties',
  });

  const res = await handleDriveResponse(
    await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?${params.toString()}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: form,
      },
    ),
  );

  return (await res.json()) as DriveFileItem;
}

export async function deleteDriveFile(
  accessToken: string,
  fileId: string,
): Promise<void> {
  await handleDriveResponse(
    await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    ),
  );
}
