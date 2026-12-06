# Design System & Style Guide — Self Improve PWA

## Konsep Utama
Aplikasi ini menggunakan gaya visual **iOS / Apple Human Interface Guidelines (HIG)** yang bersih, ringan, dan responsif untuk **Mobile (iOS)**, **Tablet (iPadOS)**, dan **Desktop (macOS/Web)**.

## Prinsip Visual iOS
1. **Tipografi Sistem:** Menggunakan *system font stack* (`-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display"`) agar menyatu dengan perangkat pengguna.
2. **Warna Sistem (Light & Dark Mode):**
   - Background utama: `#F2F2F7` (Light) / `#000000` (Dark)
   - Card / Surface: `#FFFFFF` (Light) / `#1C1C1E` (Dark)
   - Aksen utama: `#FF9500` (Light) / `#FF9F0A` (Dark) — terinspirasi dari Apple Notes
   - Teks sekunder: `#8E8E93`
   - Garis pemisah (*hairline separator*): `rgba(60, 60, 67, 0.16)` (Light) / `rgba(84, 84, 88, 0.36)` (Dark)
3. **Frosted Glass:** Header dan bar navigasi menggunakan efek blur (`backdrop-blur-xl`) dengan background semi-transparan.
4. **Grouped List & Rounded Corners:** Daftar item dikelompokkan dalam container `rounded-2xl` dengan pemisah tipis antar baris.
5. **Safe Area:** Mendukung `env(safe-area-inset-top)` dan `env(safe-area-inset-bottom)` untuk layar HP berponi/home indicator.

## Perilaku Responsif
- **Mobile (`< 768px`):**
  - Tampilan *single-column* full-screen.
  - Bottom bar tetap di bawah untuk jumlah catatan & tombol buat catatan baru.
  - Editor terbuka sebagai modal *full-screen*.
- **Tablet & Desktop (`>= 768px`):**
  - Tampilan *2-column split view* ala Apple Notes di iPadOS/macOS.
  - **Kolom Kiri (Sidebar):** Daftar catatan, pencarian, tombol buat catatan baru, dan section *Disematkan* / *Semua Ide*.
  - **Kolom Kanan (Detail/Editor):** Editor langsung terbuka tanpa modal, mendukung edit real-time, pin, dan hapus.
