import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  ImagePlus,
  Download,
  Trash2,
  SwitchCamera,
  X,
  ChevronLeft,
  ChevronRight,
  Grid3x3,
  Timer,
  Zap,
  ZapOff,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface SavedPolaroid {
  id: string;
  dataUrl: string;
  createdAt: number;
  liked?: boolean;
  deletedAt?: number;
}

type CameraFilter = 'normal' | 'warm' | 'bw' | 'vintage';

const POLAROID_STORAGE_KEY = 'self-improve-polaroids-v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const FILTER_OPTIONS: { id: CameraFilter; label: string; css: string }[] = [
  { id: 'normal', label: 'Asli', css: 'none' },
  { id: 'warm', label: 'Hangat', css: 'sepia(0.25) saturate(1.25) brightness(1.04)' },
  { id: 'bw', label: 'Mono', css: 'grayscale(1) contrast(1.15)' },
  { id: 'vintage', label: 'Klasik', css: 'sepia(0.45) contrast(0.95) brightness(0.98)' },
];

const TAPE_ROTATIONS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

function loadPolaroids(): SavedPolaroid[] {
  try {
    const raw = localStorage.getItem(POLAROID_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter(
      (item: SavedPolaroid) => !item.deletedAt || now - item.deletedAt < THIRTY_DAYS_MS
    );
  } catch {
    return [];
  }
}

function formatDateShort(ts: number): string {
  return new Date(ts).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
}

function daysRemaining(deletedAt: number): number {
  const elapsed = Date.now() - deletedAt;
  return Math.max(0, Math.ceil((THIRTY_DAYS_MS - elapsed) / (24 * 60 * 60 * 1000)));
}

export function PolaroidCameraView() {
  const [polaroids, setPolaroids] = useState<SavedPolaroid[]>(loadPolaroids);

  // Camera & settings state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState<0 | 3 | 5>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CameraFilter>('normal');

  // Lightbox (zoom + swipe) state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxOffsetX, setLightboxOffsetX] = useState(0);
  const [isLightboxDragging, setIsLightboxDragging] = useState(false);

  // Tinder mode state
  const [isTinderOpen, setIsTinderOpen] = useState(false);
  const [tinderIndex, setTinderIndex] = useState(0);
  const [tinderOffsetX, setTinderOffsetX] = useState(0);
  const [isTinderDragging, setIsTinderDragging] = useState(false);

  // Trash modal state
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const dragStartXRef = useRef(0);
  const countdownTimerRef = useRef<number | null>(null);

  const activePhotos = polaroids.filter((p) => !p.deletedAt);
  const trashedPhotos = polaroids.filter((p) => Boolean(p.deletedAt));

  useEffect(() => {
    try {
      localStorage.setItem(POLAROID_STORAGE_KEY, JSON.stringify(polaroids));
    } catch {
      // Ignore storage quota errors
    }
  }, [polaroids]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  const generateAndSavePolaroid = useCallback((rawSrc: string, cssFilter = 'none') => {
    const img = new Image();
    img.onload = () => {
      const W = 1080;
      const H = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      const maxPhotoW = W * 0.88;
      const maxPhotoH = H * 0.74;
      const imgRatio = img.width / img.height;
      let drawW = maxPhotoW;
      let drawH = drawW / imgRatio;

      if (drawH > maxPhotoH) {
        drawH = maxPhotoH;
        drawW = drawH * imgRatio;
      }

      const x = (W - drawW) / 2;
      const y = (H - drawH) / 2 - 24;

      ctx.save();
      ctx.filter = cssFilter;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.drawImage(img, x, y, drawW, drawH);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      const newItem: SavedPolaroid = {
        id: crypto.randomUUID(),
        dataUrl,
        createdAt: Date.now(),
      };
      setPolaroids((prev) => [newItem, ...prev]);
    };
    img.src = rawSrc;
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        generateAndSavePolaroid(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const stopCamera = () => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdown(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError('Izin kamera ditolak atau tidak tersedia.');
      cameraInputRef.current?.click();
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video) return;

    if (flashEnabled) {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 180);
    }

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = video.videoWidth || 1080;
    snapCanvas.height = video.videoHeight || 1440;
    const ctx = snapCanvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(snapCanvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);

    const filterCss =
      FILTER_OPTIONS.find((f) => f.id === activeFilter)?.css ?? 'none';
    generateAndSavePolaroid(snapCanvas.toDataURL('image/jpeg', 0.92), filterCss);
    stopCamera();
  };

  const handleShutterClick = () => {
    if (countdown !== null) return;
    if (timerSeconds === 0) {
      captureFrame();
      return;
    }

    let remaining = timerSeconds;
    setCountdown(remaining);
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        captureFrame();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const toggleFacingMode = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  const cycleTimer = () => {
    setTimerSeconds((prev) => (prev === 0 ? 3 : prev === 3 ? 5 : 0));
  };

  const handleDownload = (item: SavedPolaroid) => {
    const a = document.createElement('a');
    a.href = item.dataUrl;
    a.download = `polaroid-story-${item.createdAt}.jpg`;
    a.click();
  };

  const moveToTrash = (id: string) => {
    setPolaroids((prev) =>
      prev.map((p) => (p.id === id ? { ...p, deletedAt: Date.now() } : p))
    );
  };

  const restoreFromTrash = (id: string) => {
    setPolaroids((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const { deletedAt: _removed, ...rest } = p;
        return rest;
      })
    );
  };

  const deletePermanently = (id: string) => {
    setPolaroids((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleLike = (id: string, liked: boolean) => {
    setPolaroids((prev) =>
      prev.map((p) => (p.id === id ? { ...p, liked } : p))
    );
  };

  // Lightbox swipe handlers
  const onLightboxPointerDown = (e: React.PointerEvent) => {
    if (activePhotos.length <= 1) return;
    setIsLightboxDragging(true);
    dragStartXRef.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onLightboxPointerMove = (e: React.PointerEvent) => {
    if (!isLightboxDragging) return;
    setLightboxOffsetX(e.clientX - dragStartXRef.current);
  };

  const onLightboxPointerUp = () => {
    if (!isLightboxDragging || lightboxIndex === null) return;
    if (lightboxOffsetX < -60 && lightboxIndex < activePhotos.length - 1) {
      setLightboxIndex(lightboxIndex + 1);
    } else if (lightboxOffsetX > 60 && lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1);
    }
    setLightboxOffsetX(0);
    setIsLightboxDragging(false);
  };

  // Tinder swipe handlers
  const currentTinderPhoto = activePhotos[tinderIndex];

  const handleTinderDecision = (decision: 'like' | 'dislike') => {
    if (!currentTinderPhoto) return;
    if (decision === 'like') {
      toggleLike(currentTinderPhoto.id, true);
      setTinderIndex((prev) => prev + 1);
    } else {
      moveToTrash(currentTinderPhoto.id);
    }
    setTinderOffsetX(0);
  };

  const onTinderPointerDown = (e: React.PointerEvent) => {
    setIsTinderDragging(true);
    dragStartXRef.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onTinderPointerMove = (e: React.PointerEvent) => {
    if (!isTinderDragging) return;
    setTinderOffsetX(e.clientX - dragStartXRef.current);
  };

  const onTinderPointerUp = () => {
    if (!isTinderDragging) return;
    if (tinderOffsetX > 90) {
      handleTinderDecision('like');
    } else if (tinderOffsetX < -90) {
      handleTinderDecision('dislike');
    } else {
      setTinderOffsetX(0);
    }
    setIsTinderDragging(false);
  };

  const currentLightboxPhoto =
    lightboxIndex !== null ? activePhotos[lightboxIndex] : null;

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto pb-28 md:pb-10">
      {/* iOS Frosted Navigation Header */}
      <header className="safe-top sticky top-0 z-10 border-b border-[var(--ios-separator)]/50 bg-[var(--ios-bg)]/80 px-4 pb-3 pt-2 backdrop-blur-2xl md:px-8">
        <div className="mx-auto flex max-w-2xl items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Story 9:16
            </p>
            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[var(--ios-label)]">
              Foto
            </h1>
          </div>

          <div className="flex items-center gap-2 pb-1">
            {activePhotos.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTinderIndex(0);
                  setTinderOffsetX(0);
                  setIsTinderOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-full bg-[var(--ios-fill)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--ios-accent)] transition-opacity active:opacity-60"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Tinder</span>
              </button>
            )}
            {trashedPhotos.length > 0 && (
              <button
                type="button"
                onClick={() => setIsTrashOpen(true)}
                aria-label="Tong Sampah"
                className="flex items-center gap-1 rounded-full bg-[var(--ios-fill)] px-3 py-1.5 text-[13px] font-medium text-[var(--ios-red)] transition-opacity active:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{trashedPhotos.length}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 pt-4 md:px-8">
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* iOS Inset Grouped Action List */}
        <section className="overflow-hidden rounded-2xl bg-[var(--ios-card)] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <button
            type="button"
            onClick={() => startCamera(facingMode)}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors active:bg-[var(--ios-fill)]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--ios-accent)] text-white">
                <Camera className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[15px] font-medium text-[var(--ios-label)]">
                  Buka Kamera
                </p>
                <p className="text-[12px] text-[var(--ios-secondary)]">
                  Ambil foto dengan filter, grid & timer
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ios-secondary)]/70" />
          </button>

          <div className="ml-15 h-px bg-[var(--ios-separator)]/60" />

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors active:bg-[var(--ios-fill)]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
                <ImagePlus className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[15px] font-medium text-[var(--ios-label)]">
                  Pilih dari Galeri
                </p>
                <p className="text-[12px] text-[var(--ios-secondary)]">
                  Ubah foto galeri menjadi frame Polaroid
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--ios-secondary)]/70" />
          </button>
        </section>

        {cameraError && (
          <p className="px-1 text-[13px] text-[var(--ios-red)]">{cameraError}</p>
        )}

        {/* Taped Polaroid Collection Grid */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ios-secondary)]">
              Koleksi Polaroid ({activePhotos.length})
            </h2>
            {activePhotos.length > 0 && (
              <span className="text-[12px] text-[var(--ios-secondary)]">
                Ketuk untuk zoom
              </span>
            )}
          </div>

          {activePhotos.length === 0 ? (
            <div className="rounded-2xl bg-[var(--ios-card)] px-6 py-12 text-center text-[14px] text-[var(--ios-secondary)] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              Belum ada foto tersimpan. Ambil foto atau pilih dari galeri untuk mulai menempel Polaroid.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 pt-2 sm:grid-cols-3">
              {activePhotos.map((item, idx) => {
                const tilt = TAPE_ROTATIONS[idx % TAPE_ROTATIONS.length];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setLightboxIndex(idx);
                      setLightboxOffsetX(0);
                    }}
                    className={`group relative flex flex-col bg-white p-2 pb-4 shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-transform duration-200 hover:scale-[1.03] active:scale-95 ${tilt}`}
                  >
                    {/* Translucent washi tape */}
                    <span className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 rotate-1 bg-amber-100/85 shadow-xs backdrop-blur-xs" />

                    <div className="relative aspect-[9/16] w-full overflow-hidden bg-neutral-100">
                      <img
                        src={item.dataUrl}
                        alt={`Polaroid ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {item.liked && (
                        <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/90 text-white shadow-xs">
                          <Heart className="h-3.5 w-3.5 fill-current" />
                        </span>
                      )}
                    </div>

                    <span className="mt-2 text-center text-[11px] font-medium text-neutral-500">
                      {formatDateShort(item.createdAt)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* iOS Camera Viewfinder Modal */}
      {isCameraOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex flex-col bg-black text-white">
            {isFlashing && (
              <div className="pointer-events-none fixed inset-0 z-[110] bg-white opacity-90" />
            )}

            {/* Top Bar */}
            <div className="safe-top flex items-center justify-between px-4 pb-3 pt-4">
              <button
                type="button"
                onClick={stopCamera}
                aria-label="Tutup kamera"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md active:opacity-60"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold tracking-wide text-white/90 backdrop-blur-md">
                POLAROID 9:16
              </span>

              <button
                type="button"
                onClick={toggleFacingMode}
                aria-label="Balik kamera"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md active:opacity-60"
              >
                <SwitchCamera className="h-5 w-5" />
              </button>
            </div>

            {/* Video Preview */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-neutral-950">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  filter:
                    FILTER_OPTIONS.find((f) => f.id === activeFilter)?.css ??
                    'none',
                }}
                className={`h-full w-full object-cover ${
                  facingMode === 'user' ? '-scale-x-100' : ''
                }`}
              />

              {showGrid && (
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/25" />
                  ))}
                </div>
              )}

              {countdown !== null && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
                  <span className="text-7xl font-bold text-[#FFD60A] drop-shadow-lg">
                    {countdown}
                  </span>
                </div>
              )}
            </div>

            {/* iOS Camera Controls & Shutter */}
            <div className="safe-bottom flex flex-col gap-4 bg-black px-4 pb-8 pt-4">
              {/* Filter Selector */}
              <div className="flex items-center justify-center gap-2 overflow-x-auto">
                {FILTER_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFilter(f.id)}
                    className={`rounded-full px-3.5 py-1 text-[12px] font-semibold tracking-wide transition-colors ${
                      activeFilter === f.id
                        ? 'bg-[#FFD60A] text-black'
                        : 'bg-white/12 text-white/80'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-around">
                <button
                  type="button"
                  onClick={() => setShowGrid((g) => !g)}
                  aria-label="Toggle Grid"
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                    showGrid
                      ? 'bg-[#FFD60A] text-black'
                      : 'bg-white/12 text-white'
                  }`}
                >
                  <Grid3x3 className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={cycleTimer}
                  aria-label="Timer"
                  className={`flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-full px-2.5 text-[12px] font-semibold transition-colors ${
                    timerSeconds > 0
                      ? 'bg-[#FFD60A] text-black'
                      : 'bg-white/12 text-white'
                  }`}
                >
                  <Timer className="h-4 w-4" />
                  {timerSeconds > 0 && <span>{timerSeconds}s</span>}
                </button>

                <button
                  type="button"
                  onClick={handleShutterClick}
                  aria-label="Ambil foto"
                  className="flex h-[74px] w-[74px] items-center justify-center rounded-full border-[3px] border-white p-1 transition-transform active:scale-90"
                >
                  <div className="h-full w-full rounded-full bg-white" />
                </button>

                <button
                  type="button"
                  onClick={() => setFlashEnabled((f) => !f)}
                  aria-label="Toggle Flash"
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                    flashEnabled
                      ? 'bg-[#FFD60A] text-black'
                      : 'bg-white/12 text-white'
                  }`}
                >
                  {flashEnabled ? (
                    <Zap className="h-5 w-5" />
                  ) : (
                    <ZapOff className="h-5 w-5" />
                  )}
                </button>

                <div className="h-11 w-11" />
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* iOS Lightbox Zoom & Swipe Modal */}
      {lightboxIndex !== null &&
        currentLightboxPhoto &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white backdrop-blur-2xl">
            <div className="safe-top flex items-center justify-between px-4 pb-3 pt-4">
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Tutup zoom"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
              <span className="text-[13px] font-semibold text-white/80">
                {lightboxIndex + 1} dari {activePhotos.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload(currentLightboxPhoto)}
                  aria-label="Simpan IG"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    moveToTrash(currentLightboxPhoto.id);
                    if (activePhotos.length <= 1) {
                      setLightboxIndex(null);
                    } else if (lightboxIndex >= activePhotos.length - 1) {
                      setLightboxIndex(Math.max(0, lightboxIndex - 1));
                    }
                  }}
                  aria-label="Buang ke tong sampah"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/85"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4">
              <button
                type="button"
                disabled={lightboxIndex === 0}
                onClick={() => setLightboxIndex((i) => (i !== null ? Math.max(0, i - 1) : 0))}
                aria-label="Foto sebelumnya"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-white/15 disabled:opacity-30 md:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div
                onPointerDown={onLightboxPointerDown}
                onPointerMove={onLightboxPointerMove}
                onPointerUp={onLightboxPointerUp}
                onPointerCancel={onLightboxPointerUp}
                style={{
                  transform: `translateX(${lightboxOffsetX}px)`,
                  transition: isLightboxDragging
                    ? 'none'
                    : 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
                }}
                className="touch-none mx-4 max-h-[75vh] w-full max-w-[320px] cursor-grab overflow-hidden rounded-2xl bg-white p-2 shadow-2xl active:cursor-grabbing"
              >
                <img
                  src={currentLightboxPhoto.dataUrl}
                  alt="Zoom Polaroid"
                  draggable={false}
                  className="aspect-[9/16] w-full select-none object-contain"
                />
              </div>

              <button
                type="button"
                disabled={lightboxIndex === activePhotos.length - 1}
                onClick={() =>
                  setLightboxIndex((i) =>
                    i !== null ? Math.min(activePhotos.length - 1, i + 1) : 0
                  )
                }
                aria-label="Foto berikutnya"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-white/15 disabled:opacity-30 md:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* iOS Tinder Mode Modal */}
      {isTinderOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex flex-col bg-[var(--ios-bg)]/95 backdrop-blur-2xl">
            <div className="safe-top flex items-center justify-between border-b border-[var(--ios-separator)]/50 px-4 pb-3 pt-4">
              <button
                type="button"
                onClick={() => setIsTinderOpen(false)}
                className="text-[15px] font-medium text-[var(--ios-accent)]"
              >
                Tutup
              </button>
              <div className="text-center">
                <h2 className="text-[16px] font-semibold text-[var(--ios-label)]">
                  Mode Tinder
                </h2>
                <p className="text-[11px] text-[var(--ios-secondary)]">
                  Kiri: Sampah (30 hari) • Kanan: Like
                </p>
              </div>
              <div className="w-10" />
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-6">
              {!currentTinderPhoto ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <Sparkles className="h-10 w-10 text-[var(--ios-accent)]" />
                  <p className="text-[16px] font-semibold text-[var(--ios-label)]">
                    Semua foto sudah di-review
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsTinderOpen(false)}
                    className="rounded-full bg-[var(--ios-accent)] px-6 py-2.5 text-[14px] font-semibold text-white"
                  >
                    Selesai
                  </button>
                </div>
              ) : (
                <>
                  <div
                    onPointerDown={onTinderPointerDown}
                    onPointerMove={onTinderPointerMove}
                    onPointerUp={onTinderPointerUp}
                    onPointerCancel={onTinderPointerUp}
                    style={{
                      transform: `translateX(${tinderOffsetX}px) rotate(${
                        tinderOffsetX * 0.05
                      }deg)`,
                      transition: isTinderDragging
                        ? 'none'
                        : 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
                    }}
                    className="touch-none relative w-full max-w-[280px] cursor-grab overflow-hidden rounded-2xl bg-white p-2.5 pb-6 shadow-2xl active:cursor-grabbing"
                  >
                    {tinderOffsetX > 40 && (
                      <span className="absolute left-4 top-6 z-10 -rotate-12 rounded-lg border-2 border-emerald-500 bg-emerald-500/20 px-3 py-1 text-[18px] font-extrabold text-emerald-600">
                        LIKE
                      </span>
                    )}
                    {tinderOffsetX < -40 && (
                      <span className="absolute right-4 top-6 z-10 rotate-12 rounded-lg border-2 border-rose-500 bg-rose-500/20 px-3 py-1 text-[18px] font-extrabold text-rose-600">
                        BUANG
                      </span>
                    )}
                    <img
                      src={currentTinderPhoto.dataUrl}
                      alt="Tinder Polaroid"
                      draggable={false}
                      className="aspect-[9/16] w-full select-none object-contain"
                    />
                  </div>

                  <div className="mt-6 flex items-center gap-6">
                    <button
                      type="button"
                      onClick={() => handleTinderDecision('dislike')}
                      aria-label="Dislike"
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--ios-card)] text-rose-500 shadow-md active:scale-90"
                    >
                      <X className="h-7 w-7" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTinderDecision('like')}
                      aria-label="Like"
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--ios-card)] text-emerald-500 shadow-md active:scale-90"
                    >
                      <Heart className="h-7 w-7" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* iOS Sheet Modal: 30-Day Trash */}
      {isTrashOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 backdrop-blur-xs sm:items-center">
            <div className="flex max-h-[82vh] w-full max-w-lg flex-col rounded-t-[28px] bg-[var(--ios-card)] p-5 shadow-2xl sm:rounded-[28px]">
              {/* iOS Sheet Grabber */}
              <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--ios-separator)] sm:hidden" />

              <div className="flex items-center justify-between pb-3">
                <div>
                  <h3 className="text-[18px] font-bold text-[var(--ios-label)]">
                    Baru Dihapus ({trashedPhotos.length})
                  </h3>
                  <p className="text-[12px] text-[var(--ios-secondary)]">
                    Terhapus permanen otomatis setelah 30 hari.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTrashOpen(false)}
                  className="text-[15px] font-semibold text-[var(--ios-accent)]"
                >
                  Selesai
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 overflow-y-auto py-2 sm:grid-cols-3">
                {trashedPhotos.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl bg-[var(--ios-bg)] p-2"
                  >
                    <img
                      src={item.dataUrl}
                      alt="Trashed Polaroid"
                      className="aspect-[9/16] w-full rounded-xl object-cover opacity-85"
                    />
                    <span className="mt-1.5 text-center text-[11px] font-medium text-[var(--ios-secondary)]">
                      Sisa {daysRemaining(item.deletedAt!)} hari
                    </span>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => restoreFromTrash(item.id)}
                        aria-label="Pulihkan"
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[var(--ios-fill)] py-1.5 text-[11px] font-semibold text-[var(--ios-accent)]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Pulihkan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePermanently(item.id)}
                        aria-label="Hapus permanen"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
