import { useState, useRef, useEffect } from 'react';
import {
  Camera,
  ImagePlus,
  Download,
  Trash2,
  SwitchCamera,
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';

interface SavedPolaroid {
  id: string;
  dataUrl: string;
  createdAt: number;
}

const POLAROID_STORAGE_KEY = 'self-improve-polaroids-v1';

function loadPolaroids(): SavedPolaroid[] {
  try {
    const raw = localStorage.getItem(POLAROID_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function PolaroidCameraView() {
  const [polaroids, setPolaroids] = useState<SavedPolaroid[]>(loadPolaroids);
  const [activeIndex, setActiveIndex] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );
  const [cameraError, setCameraError] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const dragStartXRef = useRef(0);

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
    };
  }, []);

  const generateAndSavePolaroid = (rawSrc: string) => {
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
      setActiveIndex(0);
    };
    img.src = rawSrc;
  };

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

  const snapPhoto = () => {
    const video = videoRef.current;
    if (!video) return;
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
    generateAndSavePolaroid(snapCanvas.toDataURL('image/jpeg', 0.92));
    stopCamera();
  };

  const toggleFacingMode = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  const currentPolaroid = polaroids[activeIndex];

  const handleDownload = () => {
    if (!currentPolaroid) return;
    const a = document.createElement('a');
    a.href = currentPolaroid.dataUrl;
    a.download = `polaroid-story-${currentPolaroid.createdAt}.jpg`;
    a.click();
  };

  const handleDeleteCurrent = () => {
    if (!currentPolaroid) return;
    setPolaroids((prev) => prev.filter((p) => p.id !== currentPolaroid.id));
    setActiveIndex((prev) => Math.max(0, Math.min(prev, polaroids.length - 2)));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (polaroids.length <= 1) return;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setOffsetX(e.clientX - dragStartXRef.current);
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    if (offsetX < -60 && activeIndex < polaroids.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else if (offsetX > 60 && activeIndex > 0) {
      setActiveIndex((prev) => prev - 1);
    }
    setOffsetX(0);
    setIsDragging(false);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-[var(--ios-bg)] pb-28 md:pb-10">
      <header className="safe-top sticky top-0 z-10 bg-[var(--ios-bg)]/85 px-4 pb-3 backdrop-blur-xl md:px-8">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <div>
            <h1 className="text-[34px] font-bold tracking-tight text-[var(--ios-label)] md:text-[28px]">
              Kamera Polaroid
            </h1>
            <p className="text-[12px] text-[var(--ios-secondary)]">
              Rasio 9:16 Story IG • {polaroids.length} Foto Tersimpan
            </p>
          </div>
          {polaroids.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                aria-label="Foto baru"
                title="Buka Kamera"
                className="flex items-center gap-1 rounded-full bg-[var(--ios-accent)] px-3 py-1.5 text-[13px] font-semibold text-white active:opacity-75"
              >
                <Plus className="h-4 w-4" />
                <span>Foto</span>
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                aria-label="Pilih dari galeri"
                title="Pilih dari Galeri"
                className="rounded-full bg-[var(--ios-fill)] p-2 text-[var(--ios-label)] active:opacity-60"
              >
                <ImagePlus className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 pt-3 md:px-8">
        {/* Hidden File Inputs */}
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

        {polaroids.length === 0 ? (
          <div className="flex w-full max-w-sm flex-col items-center rounded-3xl border border-[var(--ios-separator)] bg-[var(--ios-card)] p-8 text-center shadow-xs">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ios-accent)]/15 text-[var(--ios-accent)]">
              <Camera className="h-8 w-8" />
            </div>
            <h2 className="text-[20px] font-bold text-[var(--ios-label)]">
              Buat Polaroid Story IG
            </h2>
            <p className="mt-1.5 text-[14px] text-[var(--ios-secondary)]">
              Ambil foto langsung atau pilih dari galeri. Hasilnya tersimpan di aplikasi dan bisa di-swipe.
            </p>

            <div className="mt-6 flex w-full flex-col gap-3">
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ios-accent)] py-3.5 text-[16px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                <Camera className="h-5 w-5" />
                <span>Buka Kamera</span>
              </button>

              {cameraError && (
                <p className="text-[12px] text-[var(--ios-red)]">{cameraError}</p>
              )}

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ios-fill)] py-3.5 text-[16px] font-semibold text-[var(--ios-label)] transition-transform active:scale-[0.98]"
              >
                <ImagePlus className="h-5 w-5" />
                <span>Pilih dari Galeri</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-4">
            {/* Swipeable 9:16 Polaroid Viewer */}
            <div className="relative flex w-full items-center justify-center gap-3">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                aria-label="Foto sebelumnya"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-[var(--ios-fill)] text-[var(--ios-label)] disabled:opacity-30 md:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                style={{
                  transform: `translateX(${offsetX}px)`,
                  transition: isDragging
                    ? 'none'
                    : 'transform 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
                }}
                className="touch-none w-full max-w-[260px] cursor-grab overflow-hidden rounded-2xl border border-[var(--ios-separator)] shadow-xl active:cursor-grabbing"
              >
                <img
                  src={currentPolaroid?.dataUrl}
                  alt={`Polaroid ${activeIndex + 1}`}
                  draggable={false}
                  className="aspect-[9/16] w-full select-none bg-white object-contain"
                />
              </div>

              <button
                type="button"
                disabled={activeIndex === polaroids.length - 1}
                onClick={() =>
                  setActiveIndex((i) => Math.min(polaroids.length - 1, i + 1))
                }
                aria-label="Foto berikutnya"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-[var(--ios-fill)] text-[var(--ios-label)] disabled:opacity-30 md:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Pagination Indicator */}
            {polaroids.length > 1 && (
              <p className="text-[12px] font-medium text-[var(--ios-secondary)]">
                {activeIndex + 1} / {polaroids.length} • Swipe kiri/kanan
              </p>
            )}

            {/* Actions */}
            <div className="flex w-full max-w-[260px] items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--ios-accent)] py-3 text-[15px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                <Download className="h-4 w-4" />
                <span>Simpan IG</span>
              </button>
              <button
                type="button"
                onClick={handleDeleteCurrent}
                aria-label="Hapus foto ini"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ios-fill)] text-[var(--ios-red)] active:opacity-60"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Live Camera Viewfinder Modal */}
      {isCameraOpen && (
        <div className="animate-ios-fade-in fixed inset-0 z-50 flex flex-col bg-black">
          <div className="safe-top flex items-center justify-between px-4 pb-3 pt-4">
            <button
              type="button"
              onClick={stopCamera}
              aria-label="Tutup kamera"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md active:opacity-60"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="text-[15px] font-semibold text-white">
              Kamera Polaroid
            </span>
            <button
              type="button"
              onClick={toggleFacingMode}
              aria-label="Balik kamera"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md active:opacity-60"
            >
              <SwitchCamera className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${
                facingMode === 'user' ? '-scale-x-100' : ''
              }`}
            />
          </div>

          <div className="safe-bottom flex items-center justify-center bg-black/80 py-6">
            <button
              type="button"
              onClick={snapPhoto}
              aria-label="Ambil foto"
              className="flex h-18 w-18 items-center justify-center rounded-full border-4 border-white p-1 transition-transform active:scale-90"
            >
              <div className="h-full w-full rounded-full bg-white" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
