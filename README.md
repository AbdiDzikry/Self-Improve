# Self Improve (Personal Sulthan)

Aplikasi web **PWA (Progressive Web App)** bergaya **iOS** untuk kebutuhan *self-improvement* personal. Ringan, mendukung mode offline (*offline-first*), dapat di-install di layar utama HP (iOS & Android), serta responsif untuk tampilan Mobile, Tablet, dan Desktop.

## Fitur Saat Ini

1. **Catatan Ide (Quick Notes)**
   - Mencatat ide yang tiba-tiba terlintas dengan cepat.
   - Menyematkan (*pin*) ide penting agar selalu berada di atas.
   - Pencarian ide secara *real-time*.
   - Edit dan hapus catatan dengan penyimpanan otomatis di browser (`localStorage`).

## Tampilan & Desain

- Mengadopsi gaya visual **iOS / Apple Human Interface Guidelines** (Light & Dark mode otomatis, *frosted glass*, *system font*, dan *safe-area* untuk layar HP).
- **Floating Pill Navigation:** Navigasi ikon mengambang di bawah pada Mobile dan di sisi kiri pada Tablet/Desktop.
- **Responsive Split View:** Single-column + modal full-screen di Mobile, serta 2-column split view di Tablet & Desktop.
- Panduan desain lengkap tersedia di [STYLE.md](./STYLE.md).

## Tech Stack

- **Framework:** React + TypeScript + Vite
- **Styling:** Tailwind CSS v4
- **PWA:** `vite-plugin-pwa`
- **Icons:** `lucide-react`
- **Storage:** Browser `localStorage` (offline-first, tanpa backend)

## Menjalankan Secara Lokal

```bash
# Install dependencies
npm install

# Jalankan server development (tambahkan --host untuk akses dari HP di Wi-Fi yang sama)
npm run dev -- --host

# Build untuk production
npm run build
```

## Deploy

Aplikasi ini terhubung dengan Vercel:
- **Production URL:** https://personal-sulthan.vercel.app
