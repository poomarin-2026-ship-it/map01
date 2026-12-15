import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ExternalLink,
  FileText,
  FolderOpen,
  HardDrive,
  Loader2,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MAP_LOCATIONS, type MapLocation } from '../data/mapLocations';
import {
  createDriveStationNote,
  deleteDriveFile,
  DriveAuthError,
  listDriveFiles,
  readDriveTextContent,
  updateDriveTextFile,
  uploadFileToDrive,
  type DriveFileItem,
} from '../services/googleDrive';
import { buildStationNoteTitle, formatDriveFileSize } from '../utils/driveHelpers';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleDriveDrawerProps {
  isOpen: boolean;
  isNight: boolean;
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isSigningIn: boolean;
  authNotice: string | null;
  user: User | null;
  accessToken: string | null;
  selectedLocation: MapLocation | null;
  onClose: () => void;
  onSignIn: () => void;
  onLogout: () => void;
  onAuthExpired: () => void;
  onFocusLocationId: (locationId: string) => void;
}

type PendingConfirmation =
  | {
      kind: 'delete';
      file: DriveFileItem;
    }
  | {
      kind: 'update';
      file: DriveFileItem;
      newName: string;
      newContent: string;
    };

export const GoogleDriveDrawer: React.FC<GoogleDriveDrawerProps> = ({
  isOpen,
  isNight,
  isCheckingAuth,
  needsAuth,
  isSigningIn,
  authNotice,
  user,
  accessToken,
  selectedLocation,
  onClose,
  onSignIn,
  onLogout,
  onAuthExpired,
  onFocusLocationId,
}) => {
  const [activeTab, setActiveTab] = useState<'files' | 'create'>('files');
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bioWayOnly, setBioWayOnly] = useState(false);

  // Create note state
  const [noteStationId, setNoteStationId] = useState<string>(
    selectedLocation?.id ?? MAP_LOCATIONS[0].id,
  );
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Edit existing text/doc file state
  const [editingFile, setEditingFile] = useState<DriveFileItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editContent, setEditContent] = useState('');
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);

  // Mandatory explicit confirmation modal state for update/delete
  const [pendingConfirm, setPendingConfirm] =
    useState<PendingConfirmation | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (selectedLocation) {
      setNoteStationId(selectedLocation.id);
    }
  }, [selectedLocation]);

  const fetchFiles = useCallback(async () => {
    if (!accessToken || needsAuth) return;
    setIsLoadingFiles(true);
    setFilesError(null);
    try {
      const result = await listDriveFiles(accessToken, searchQuery, bioWayOnly);
      setFiles(result);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        setFilesError(
          err instanceof Error
            ? err.message
            : 'ไม่สามารถโหลดรายการไฟล์จาก Google Drive ได้',
        );
      }
    } finally {
      setIsLoadingFiles(false);
    }
  }, [accessToken, needsAuth, searchQuery, bioWayOnly, onAuthExpired]);

  useEffect(() => {
    if (isOpen && !needsAuth && accessToken) {
      void fetchFiles();
    }
  }, [isOpen, needsAuth, accessToken, fetchFiles]);

  if (!isOpen) return null;

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    const station =
      MAP_LOCATIONS.find((l) => l.id === noteStationId) ?? MAP_LOCATIONS[0];
    const finalTitle = buildStationNoteTitle(station.name, noteTitle);
    const finalContent =
      noteContent.trim() ||
      `บันทึกการเรียนรู้ฐาน: ${station.name}\nโซน: ${station.zoneLabel}\nรายละเอียด: ${station.description}`;

    setIsSubmitting(true);
    setFilesError(null);
    setActionMessage(null);
    try {
      const created = await createDriveStationNote(
        accessToken,
        finalTitle,
        finalContent,
        station.id,
        station.name,
      );
      setFiles((prev) => [created, ...prev]);
      setNoteTitle('');
      setNoteContent('');
      setActionMessage(`บันทึก "${created.name}" ลง Google Drive แล้ว`);
      setActiveTab('files');
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        setFilesError(
          err instanceof Error ? err.message : 'ไม่สามารถสร้างไฟล์ใน Google Drive ได้',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadSelectedFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file || !accessToken) return;
    e.target.value = '';

    const station = MAP_LOCATIONS.find((l) => l.id === noteStationId);
    setIsSubmitting(true);
    setFilesError(null);
    setActionMessage(null);
    try {
      const uploaded = await uploadFileToDrive(
        accessToken,
        file,
        station?.id,
        station?.name,
      );
      setFiles((prev) => [uploaded, ...prev]);
      setActionMessage(`อัปโหลด "${uploaded.name}" ไปยัง Google Drive แล้ว`);
      setActiveTab('files');
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        setFilesError(
          err instanceof Error ? err.message : 'อัปโหลดไฟล์ไปยัง Google Drive ไม่สำเร็จ',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = async (file: DriveFileItem) => {
    if (!accessToken) return;
    setIsLoadingEdit(true);
    setFilesError(null);
    try {
      const text = await readDriveTextContent(
        accessToken,
        file.id,
        file.mimeType,
      );
      setEditingFile(file);
      setEditName(file.name);
      setEditContent(text);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        setFilesError(
          err instanceof Error
            ? err.message
            : 'ไฟล์ประเภทนี้ไม่รองรับการแก้ไขข้อความในแอป กรุณาเปิดใน Google Drive',
        );
      }
    } finally {
      setIsLoadingEdit(false);
    }
  };

  const handleConfirmPendingAction = async () => {
    if (!pendingConfirm || !accessToken) return;
    setIsSubmitting(true);
    setFilesError(null);
    setActionMessage(null);
    try {
      if (pendingConfirm.kind === 'delete') {
        await deleteDriveFile(accessToken, pendingConfirm.file.id);
        setFiles((prev) =>
          prev.filter((item) => item.id !== pendingConfirm.file.id),
        );
        setActionMessage(`ลบไฟล์ "${pendingConfirm.file.name}" เรียบร้อยแล้ว`);
      } else {
        const updated = await updateDriveTextFile(
          accessToken,
          pendingConfirm.file.id,
          pendingConfirm.newName,
          pendingConfirm.newContent,
        );
        setFiles((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setEditingFile(null);
        setActionMessage(`อัปเดตไฟล์ "${updated.name}" เรียบร้อยแล้ว`);
      }
      setPendingConfirm(null);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        setPendingConfirm(null);
        onAuthExpired();
      } else {
        setFilesError(
          err instanceof Error ? err.message : 'การดำเนินการกับ Google Drive ล้มเหลว',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const surfaceClass = isNight
    ? 'border-slate-700 bg-slate-900/96 text-slate-100'
    : 'border-stone-200 bg-white/98 text-slate-800';

  const subSurfaceClass = isNight
    ? 'border-slate-700 bg-slate-800 text-slate-100'
    : 'border-stone-200 bg-stone-50 text-slate-800';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-end bg-slate-950/35 p-3 sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="เชื่อมต่อและจัดการไฟล์ Google Drive"
        className={`relative flex h-full max-h-[820px] w-full max-w-[440px] flex-col rounded-2xl border shadow-2xl ${surfaceClass}`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${
            isNight ? 'border-slate-800' : 'border-stone-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <HardDrive
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <h2 className="font-display text-sm font-bold truncate">
              คลังเอกสาร Google Drive
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง Google Drive"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
              isNight
                ? 'text-slate-300 hover:bg-slate-800'
                : 'text-slate-500 hover:bg-stone-100'
            }`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {isCheckingAuth ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
            <p className="text-xs text-slate-500">กำลังตรวจสอบสถานะการเชื่อมต่อ...</p>
          </div>
        ) : needsAuth ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${subSurfaceClass}`}
            >
              <HardDrive className="h-7 w-7 text-emerald-600" aria-hidden="true" />
            </div>
            <h3 className="font-display mt-4 text-base font-bold">
              เชื่อมต่อ Google Drive
            </h3>
            <p
              className={`mt-2 max-w-xs text-xs leading-relaxed ${
                isNight ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              ลงชื่อเข้าใช้ด้วยบัญชี Google เพื่อเรียกดู ค้นหา และจัดเก็บแบบบันทึกการเรียนรู้หรือรูปภาพของแต่ละฐานในแผนที่ชีววิถี 3 มิติลงใน Google Drive ของคุณโดยตรง
            </p>

            <div className="mt-5 flex w-full justify-center">
              <GoogleSignInButton
                onClick={onSignIn}
                disabled={isSigningIn}
                label={isSigningIn ? 'กำลังเข้าสู่ระบบ...' : 'Sign in with Google'}
              />
            </div>

            {authNotice && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"
              >
                {authNotice}
              </p>
            )}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Signed-in account bar */}
            <div
              className={`flex items-center justify-between gap-2 border-b px-4 py-2.5 text-xs ${
                isNight
                  ? 'border-slate-800 bg-slate-800/60'
                  : 'border-stone-200 bg-stone-50'
              }`}
            >
              <div className="min-w-0">
                <p className="font-semibold truncate">
                  {user?.displayName || 'บัญชี Google'}
                </p>
                <p
                  className={`truncate text-[11px] ${
                    isNight ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {user?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  isNight
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-100'
                }`}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ออกจากระบบ</span>
              </button>
            </div>

            {/* Tabs */}
            <div className="px-4 pt-3">
              <div
                className={`grid grid-cols-2 gap-1 rounded-xl p-1 ${
                  isNight ? 'bg-slate-800' : 'bg-stone-100'
                }`}
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'files'}
                  onClick={() => setActiveTab('files')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === 'files'
                      ? isNight
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-900 shadow-sm'
                      : isNight
                        ? 'text-slate-300'
                        : 'text-slate-600'
                  }`}
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ไฟล์ใน Drive</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'create'}
                  onClick={() => setActiveTab('create')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === 'create'
                      ? isNight
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-900 shadow-sm'
                      : isNight
                        ? 'text-slate-300'
                        : 'text-slate-600'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>บันทึกฐานเรียนรู้</span>
                </button>
              </div>
            </div>

            {/* Status / error messages */}
            {actionMessage && (
              <div className="mx-4 mt-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                {actionMessage}
              </div>
            )}
            {filesError && (
              <div
                role="alert"
                className="mx-4 mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900"
              >
                <span className="min-w-0 flex-1">{filesError}</span>
                <button
                  type="button"
                  onClick={() => void fetchFiles()}
                  className="shrink-0 font-semibold underline"
                >
                  ลองใหม่
                </button>
              </div>
            )}

            {/* Tab Content */}
            {activeTab === 'files' ? (
              <div className="flex min-h-0 flex-1 flex-col px-4 pt-3 pb-4">
                {/* Search & filter row */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void fetchFiles();
                      }}
                      placeholder="ค้นหาชื่อไฟล์ใน Google Drive..."
                      aria-label="ค้นหาชื่อไฟล์ใน Google Drive"
                      className={`w-full rounded-lg border py-1.5 pr-3 pl-8 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${subSurfaceClass}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void fetchFiles()}
                    aria-label="รีเฟรชรายการไฟล์"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${subSurfaceClass}`}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBioWayOnly(false)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                        !bioWayOnly
                          ? 'bg-emerald-600 text-white'
                          : isNight
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-stone-100 text-slate-600'
                      }`}
                    >
                      ทั้งหมดใน Drive
                    </button>
                    <button
                      type="button"
                      onClick={() => setBioWayOnly(true)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                        bioWayOnly
                          ? 'bg-emerald-600 text-white'
                          : isNight
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-stone-100 text-slate-600'
                      }`}
                    >
                      เฉพาะบันทึกชีววิถี
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleUploadSelectedFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1 rounded-lg border border-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 whitespace-nowrap"
                  >
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    <span>อัปโหลดไฟล์</span>
                  </button>
                </div>

                {/* Inline Editor when editing a file */}
                {editingFile ? (
                  <div
                    className={`mt-3 flex flex-1 flex-col rounded-xl border p-3 ${subSurfaceClass}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        แก้ไขไฟล์: {editingFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingFile(null)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        ยกเลิก
                      </button>
                    </div>
                    <label className="mt-2 block text-[11px] font-medium">
                      ชื่อไฟล์
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs ${
                          isNight
                            ? 'border-slate-600 bg-slate-900 text-white'
                            : 'border-stone-300 bg-white text-slate-900'
                        }`}
                      />
                    </label>
                    <label className="mt-2 flex flex-1 flex-col text-[11px] font-medium">
                      เนื้อหา
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className={`mt-1 flex-1 resize-none rounded-lg border p-2.5 text-xs ${
                          isNight
                            ? 'border-slate-600 bg-slate-900 text-white'
                            : 'border-stone-300 bg-white text-slate-900'
                        }`}
                      />
                    </label>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingFile(null)}
                        className="rounded-lg border px-3 py-1.5 text-xs font-medium"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingConfirm({
                            kind: 'update',
                            file: editingFile,
                            newName: editName.trim() || editingFile.name,
                            newContent: editContent,
                          })
                        }
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        บันทึกการแก้ไข
                      </button>
                    </div>
                  </div>
                ) : (
                  /* File List */
                  <div className="map-scroll mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
                    {isLoadingFiles ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-16 rounded-xl border p-3 ${
                            isNight
                              ? 'border-slate-800 bg-slate-800/70'
                              : 'border-stone-200 bg-stone-100'
                          }`}
                        />
                      ))
                    ) : files.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <FileText
                          className="h-8 w-8 text-slate-400"
                          aria-hidden="true"
                        />
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          ไม่พบไฟล์ใน Google Drive
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          ลองเปลี่ยนคำค้นหา หรือสร้างบันทึกฐานเรียนรู้ใหม่
                        </p>
                      </div>
                    ) : (
                      files.map((file) => {
                        const stationId = file.appProperties?.stationId;
                        const stationName = file.appProperties?.stationName;
                        const isEditableText =
                          file.mimeType === 'application/vnd.google-apps.document' ||
                          file.mimeType.startsWith('text/');

                        return (
                          <div
                            key={file.id}
                            className={`rounded-xl border p-3 ${subSurfaceClass}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold">
                                  {file.name}
                                </p>
                                <p
                                  className={`mt-0.5 text-[11px] ${
                                    isNight ? 'text-slate-400' : 'text-slate-500'
                                  }`}
                                >
                                  {formatDriveFileSize(file.size)}
                                  {file.modifiedTime && (
                                    <>
                                      {' · '}
                                      {new Date(file.modifiedTime).toLocaleDateString(
                                        'th-TH',
                                      )}
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {stationId && (
                                <button
                                  type="button"
                                  onClick={() => onFocusLocationId(stationId)}
                                  className="flex items-center gap-1 rounded-lg bg-emerald-600/10 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-600/20"
                                >
                                  <MapPin className="h-3 w-3" aria-hidden="true" />
                                  <span>ดูบนแผนที่ ({stationName || stationId})</span>
                                </button>
                              )}

                              {file.webViewLink && (
                                <a
                                  href={file.webViewLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                                    isNight
                                      ? 'border-slate-700 text-slate-200 hover:bg-slate-700'
                                      : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-100'
                                  }`}
                                >
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  <span>เปิด</span>
                                </a>
                              )}

                              {isEditableText && (
                                <button
                                  type="button"
                                  disabled={isLoadingEdit}
                                  onClick={() => void handleStartEdit(file)}
                                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                                    isNight
                                      ? 'border-slate-700 text-slate-200 hover:bg-slate-700'
                                      : 'border-stone-200 bg-white text-slate-700 hover:bg-stone-100'
                                  }`}
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                  <span>แก้ไข</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  setPendingConfirm({ kind: 'delete', file })
                                }
                                className="flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>ลบ</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Create Bio-Way Station Note Tab */
              <form
                onSubmit={handleCreateNote}
                className="flex min-h-0 flex-1 flex-col gap-3 px-4 pt-3 pb-4"
              >
                <label className="block text-xs font-semibold">
                  เลือกฐานการเรียนรู้บนแผนที่
                  <select
                    value={noteStationId}
                    onChange={(e) => setNoteStationId(e.target.value)}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-2 text-xs ${subSurfaceClass}`}
                  >
                    {MAP_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.zoneLabel})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-semibold">
                  ชื่อเอกสาร (Google Docs)
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder={`เช่น [ชีววิถี] บันทึกฐาน ${
                      MAP_LOCATIONS.find((l) => l.id === noteStationId)?.name ?? ''
                    }`}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-2 text-xs ${subSurfaceClass}`}
                  />
                </label>

                <label className="flex flex-1 flex-col text-xs font-semibold">
                  รายละเอียดการสังเกต / กิจกรรมฐาน
                  <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="จดบันทึกผลการสำรวจ สภาพพืช/สัตว์ การดูแลรักษา หรือกิจกรรมนักเรียน..."
                    className={`mt-1 flex-1 resize-none rounded-lg border p-2.5 text-xs ${subSurfaceClass}`}
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>บันทึกเป็น Google Docs ลง Drive</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Mandatory Custom Confirmation Modal for Mutating/Destructive Drive Operations */}
        {pendingConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ยืนยันการดำเนินการกับ Google Drive"
            className="absolute inset-0 z-50 flex items-center justify-center rounded-2xl bg-slate-950/60 p-5"
          >
            <div
              className={`w-full max-w-sm rounded-2xl border p-4 shadow-2xl ${surfaceClass}`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-500"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-sm font-bold">
                    {pendingConfirm.kind === 'delete'
                      ? 'ยืนยันการลบไฟล์จาก Google Drive'
                      : 'ยืนยันการบันทึกทับไฟล์ใน Google Drive'}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isNight ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {pendingConfirm.kind === 'delete'
                      ? `คุณต้องการลบไฟล์ "${pendingConfirm.file.name}" ออกจาก Google Drive อย่างถาวรหรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้`
                      : `คุณต้องการแก้ไขและบันทึกทับเนื้อหาของไฟล์ "${pendingConfirm.newName}" ใน Google Drive หรือไม่?`}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setPendingConfirm(null)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    isNight
                      ? 'border-slate-700 bg-slate-800 text-slate-200'
                      : 'border-stone-200 bg-white text-slate-700'
                  }`}
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleConfirmPendingAction()}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
                    pendingConfirm.kind === 'delete'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {isSubmitting
                    ? 'กำลังดำเนินการ...'
                    : pendingConfirm.kind === 'delete'
                      ? 'ยืนยันการลบ'
                      : 'ยืนยันการแก้ไข'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
