import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { Eye, EyeOff, HardDrive } from 'lucide-react';
import { MAP_LOCATIONS, type MapLocation } from './data/mapLocations';
import {
  BioWayMapEngine,
  type ProjectedLabelPosition,
} from './scene/BioWayMapEngine';
import {
  googleSignIn,
  initAuth,
  invalidateAccessToken,
  logout,
} from './services/googleAuth';
import { computeDayNightEnvironment } from './utils/mapLogic';
import { FloatingLabels } from './components/FloatingLabels';
import { LeftLocationMenu } from './components/LeftLocationMenu';
import { DayNightPanel } from './components/DayNightPanel';
import { LocationDetailCard } from './components/LocationDetailCard';
import { GoogleDriveDrawer } from './components/GoogleDriveDrawer';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BioWayMapEngine | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timeHour, setTimeHour] = useState<number>(11.5);
  const [menuOpen, setMenuOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true,
  );
  const [labelsVisible, setLabelsVisible] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Google Drive Auth & Drawer state
  const [driveOpen, setDriveOpen] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const env = useMemo(() => computeDayNightEnvironment(timeHour), [timeHour]);
  const selectedLocation = useMemo(
    () => MAP_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId],
  );

  // Sync key interactive state to DOM attributes for clean inspection
  useEffect(() => {
    document.body.dataset.timePeriod = env.isNight ? 'night' : 'day';
    document.body.dataset.selectedLocation = selectedId ?? 'overview';
    document.body.dataset.driveAuth = needsAuth ? 'signed-out' : 'signed-in';
  }, [env.isNight, selectedId, needsAuth]);

  // Initialize Firebase Google Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAccessToken(result.accessToken);
      setNeedsAuth(false);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setAuthNotice(
        'ไม่สามารถเข้าสู่ระบบ Google ได้ กรุณาอนุญาตหน้าต่างป๊อปอัปและลองใหม่อีกครั้ง',
      );
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
  }, []);

  const handleAuthExpired = useCallback(() => {
    invalidateAccessToken();
    setAccessToken(null);
    setNeedsAuth(true);
    setAuthNotice('เซสชัน Google Drive หมดอายุ กรุณาลงชื่อเข้าใช้ใหม่อีกครั้ง');
  }, []);

  const handleUpdateLabels = useCallback((positions: ProjectedLabelPosition[]) => {
    for (const pos of positions) {
      const el = labelRefs.current[pos.id];
      if (!el) continue;
      if (!pos.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.transform = `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    }
  }, []);

  const callbacksRef = useRef({
    onSelectLocation: (id: string | null) => setSelectedId(id),
    onUpdateLabels: handleUpdateLabels,
    onWebGLError: (msg: string) => setWebglError(msg),
  });
  callbacksRef.current.onSelectLocation = (id) => setSelectedId(id);
  callbacksRef.current.onUpdateLabels = handleUpdateLabels;

  // Mount Three.js engine once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const engine = new BioWayMapEngine(mountEl, {
      onSelectLocation: (id) => callbacksRef.current.onSelectLocation(id),
      onUpdateLabels: (pos) => callbacksRef.current.onUpdateLabels(pos),
      onWebGLError: (msg) => callbacksRef.current.onWebGLError?.(msg),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Push day/night time updates into 3D scene
  useEffect(() => {
    engineRef.current?.setTimeHour(timeHour);
  }, [timeHour]);

  // Sync selectedId into engine for label priority
  useEffect(() => {
    engineRef.current?.setSelectedLocationId(selectedId);
  }, [selectedId]);

  const handleSelectLocation = useCallback((loc: MapLocation) => {
    setSelectedId(loc.id);
    engineRef.current?.flyToLocation(loc);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMenuOpen(false);
    }
  }, []);

  const handleSelectLocationById = useCallback(
    (id: string) => {
      const loc = MAP_LOCATIONS.find((l) => l.id === id);
      if (loc) handleSelectLocation(loc);
    },
    [handleSelectLocation],
  );

  const handleResetOverview = useCallback(() => {
    setSelectedId(null);
    engineRef.current?.resetOverview();
  }, []);

  const handleStepLocation = useCallback(
    (dir: -1 | 1) => {
      const idx = selectedId
        ? MAP_LOCATIONS.findIndex((l) => l.id === selectedId)
        : 0;
      const nextIdx =
        (idx + dir + MAP_LOCATIONS.length) % MAP_LOCATIONS.length;
      handleSelectLocation(MAP_LOCATIONS[nextIdx]);
    },
    [selectedId, handleSelectLocation],
  );

  return (
    <main className="relative h-full w-full overflow-hidden">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="แผนที่ชีววิถี 3 มิติแบบโต้ตอบได้"
      />

      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-6 text-center text-white">
          <div className="max-w-sm rounded-2xl border border-slate-700 bg-slate-800 p-6">
            <h1 className="font-display text-lg font-bold">
              ไม่สามารถแสดงผล 3 มิติได้
            </h1>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}

      {/* Floating Thai Labels above 3D Buildings */}
      <FloatingLabels
        selectedId={selectedId}
        labelsVisible={labelsVisible}
        isNight={env.isNight}
        labelRefs={labelRefs}
        onSelectLocation={handleSelectLocationById}
        onHoverLocation={(id) => engineRef.current?.setHoveredLocationId(id)}
      />

      {/* Top Center Compact Title + Label Toggle + Google Drive Button (Desktop) */}
      <header className="pointer-events-none fixed top-4 left-1/2 z-20 hidden -translate-x-1/2 md:flex items-center gap-2">
        <div
          className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-2 shadow-md ${
            env.isNight
              ? 'border-slate-700 bg-slate-900/95 text-slate-100'
              : 'border-stone-200 bg-white/95 text-slate-900'
          }`}
        >
          <h1 className="font-display text-sm font-bold tracking-tight whitespace-nowrap">
            ศูนย์การเรียนรู้เศรษฐกิจพอเพียง · แผนที่ชีววิถี 3 มิติ
          </h1>
          <span
            aria-hidden="true"
            className={env.isNight ? 'text-slate-600' : 'text-stone-300'}
          >
            |
          </span>
          <button
            type="button"
            onClick={() => setLabelsVisible((v) => !v)}
            aria-label={labelsVisible ? 'ซ่อนป้ายชื่อบนแผนที่' : 'แสดงป้ายชื่อบนแผนที่'}
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              env.isNight
                ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
            }`}
          >
            {labelsVisible ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{labelsVisible ? 'ป้ายชื่อ: เปิด' : 'ป้ายชื่อ: ปิด'}</span>
          </button>
          <span
            aria-hidden="true"
            className={env.isNight ? 'text-slate-600' : 'text-stone-300'}
          >
            |
          </span>
          <button
            type="button"
            onClick={() => setDriveOpen(true)}
            aria-label="เปิดหน้าต่าง Google Drive"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              needsAuth
                ? env.isNight
                  ? 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{needsAuth ? 'Google Drive' : 'Drive (เชื่อมต่อแล้ว)'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Google Drive Button (positioned below left menu toggle without overlap) */}
      {!menuOpen && (
        <div className="fixed top-14 left-3 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setDriveOpen(true)}
            aria-label="เปิดหน้าต่าง Google Drive"
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-lg transition-colors whitespace-nowrap ${
              env.isNight
                ? 'border-slate-700 bg-slate-900/95 text-amber-300'
                : 'border-stone-200 bg-white/95 text-emerald-700'
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Google Drive</span>
          </button>
        </div>
      )}

      {/* Left Menu: Select Buildings / Locations */}
      <LeftLocationMenu
        isOpen={menuOpen}
        isNight={env.isNight}
        selectedId={selectedId}
        onToggleOpen={() => setMenuOpen((o) => !o)}
        onSelectLocation={handleSelectLocation}
        onResetOverview={handleResetOverview}
      />

      {/* Right Control: Day / Night Time Slider & Presets */}
      <DayNightPanel timeHour={timeHour} onChangeTime={setTimeHour} />

      {/* Bottom Center Selected Location Detail Card */}
      {selectedLocation ? (
        <LocationDetailCard
          location={selectedLocation}
          isNight={env.isNight}
          onPrev={() => handleStepLocation(-1)}
          onNext={() => handleStepLocation(1)}
          onResetOverview={handleResetOverview}
          onOpenDrive={() => setDriveOpen(true)}
        />
      ) : (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 hidden -translate-x-1/2 sm:block">
          <p
            className={`rounded-xl border px-3.5 py-1.5 text-xs shadow-sm whitespace-nowrap ${
              env.isNight
                ? 'border-slate-700 bg-slate-900/90 text-slate-300'
                : 'border-stone-200 bg-white/90 text-slate-600'
            }`}
          >
            ลากเพื่อหมุน 360° · เลื่อนลูกกลิ้งเพื่อซูม · คลิกขวาเพื่อเลื่อนมุมมอง · คลิกที่ป้ายชื่อหรืออาคารเพื่อดูรายละเอียด
          </p>
        </div>
      )}

      {/* Google Drive Integration Drawer */}
      <GoogleDriveDrawer
        isOpen={driveOpen}
        isNight={env.isNight}
        isCheckingAuth={isCheckingAuth}
        needsAuth={needsAuth}
        isSigningIn={isSigningIn}
        authNotice={authNotice}
        user={user}
        accessToken={accessToken}
        selectedLocation={selectedLocation}
        onClose={() => setDriveOpen(false)}
        onSignIn={() => void handleGoogleSignIn()}
        onLogout={() => void handleLogout()}
        onAuthExpired={handleAuthExpired}
        onFocusLocationId={(id) => {
          handleSelectLocationById(id);
          setDriveOpen(false);
        }}
      />
    </main>
  );
}
