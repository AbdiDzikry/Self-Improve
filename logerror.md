# Membuat PWA Tailwind Terasa Seperti Aplikasi iOS

Panduan singkat berdasarkan Apple Human Interface Guidelines (HIG). Tujuannya: menghilangkan kesan "ini default Tailwind" dan mendekati rasa native iOS.

---

## 1. Kenapa Masih Terlihat "Tailwind Banget"?

Tanda-tanda yang paling sering membocorkan:

| Tanda | Kenapa terlihat |
|---|---|
| Warna `blue-500`, `indigo-600`, `gray-100` | Palet default Tailwind sangat dikenal |
| Font Inter / font web lain | iOS memakai SF Pro |
| `rounded-lg` + `shadow-md` di semua tombol | iOS jarang memakai shadow berat |
| Efek `hover:` dan `focus:ring` | iOS tidak punya hover; fokusnya berbeda |
| Ukuran teks `text-sm` / `text-base` (14/16px) | iOS memakai 17pt sebagai body |
| Tombol kecil (`px-4 py-2`) | iOS minimal area sentuh 44pt |
| Background putih polos untuk semua | iOS memakai lapisan: putih + abu grouped |

---

## 2. Font: SF Pro

iOS memakai **SF Pro** (Text untuk ukuran kecil, Display untuk besar). Di web, font ini hanya bisa dipakai lewat **system font stack** (SF Pro tidak boleh di-host sendiri):

```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text",
             "SF Pro Display", system-ui, "Helvetica Neue", Arial, sans-serif;
```

Di perangkat iOS ini otomatis menjadi SF Pro. Di Android/Windows jatuh ke font sistem masing-masing, dan itu normal untuk PWA.

### Skala tipografi iOS (Dynamic Type, ukuran default)

| Style | Ukuran | Weight | Pemakaian |
|---|---|---|---|
| Large Title | 34 | Regular/Bold | Judul halaman utama |
| Title 1 | 28 | Regular | Judul bagian |
| Title 2 | 22 | Regular | Sub judul |
| Title 3 | 20 | Regular | Judul kecil |
| **Headline** | **17** | **Semibold** | Judul item list |
| **Body** | **17** | Regular | Teks utama |
| Callout | 16 | Regular | Teks pendukung |
| Subheadline | 15 | Regular | Keterangan list |
| Footnote | 13 | Regular | Catatan, header grouped list |
| Caption 1 | 12 | Regular | Label kecil |
| Caption 2 | 11 | Regular | Label terkecil (tab bar) |

Poin penting: **body iOS adalah 17px**, bukan 16px. Weight yang dipakai hanya Regular, Medium, Semibold, Bold. Hindari `font-light` dan `font-extrabold`.

### Letter spacing (tracking)
SF Pro memakai tracking sedikit negatif di ukuran besar:

- Large Title (34): sekitar `0.37px`
- Title 1 (28): `0.36px`
- Body (17): `-0.41px`
- Footnote (13): `-0.08px`

Detail kecil ini sangat membantu kesan native.

### Konfigurasi Tailwind

```js
// tailwind.config.js
module.exports = {
  theme: {
    fontFamily: {
      sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro Display"', 'system-ui', 'sans-serif'],
    },
    fontSize: {
      'caption2':  ['11px', { lineHeight: '13px', letterSpacing: '0.06px' }],
      'caption1':  ['12px', { lineHeight: '16px' }],
      'footnote':  ['13px', { lineHeight: '18px', letterSpacing: '-0.08px' }],
      'subhead':   ['15px', { lineHeight: '20px', letterSpacing: '-0.24px' }],
      'callout':   ['16px', { lineHeight: '21px', letterSpacing: '-0.32px' }],
      'body':      ['17px', { lineHeight: '22px', letterSpacing: '-0.41px' }],
      'title3':    ['20px', { lineHeight: '25px', letterSpacing: '0.38px' }],
      'title2':    ['22px', { lineHeight: '28px', letterSpacing: '0.35px' }],
      'title1':    ['28px', { lineHeight: '34px', letterSpacing: '0.36px' }],
      'largetitle':['34px', { lineHeight: '41px', letterSpacing: '0.37px' }],
    },
  },
}
```

Pemakaian: `text-body`, `text-footnote`, `text-largetitle font-bold`.

---

## 3. Warna iOS (System Colors)

Jangan pakai palet Tailwind bawaan. Ganti dengan warna sistem iOS.

### Warna aksen

| Nama | Light | Dark |
|---|---|---|
| Blue (tint default) | `#007AFF` | `#0A84FF` |
| Green | `#34C759` | `#30D158` |
| Red | `#FF3B30` | `#FF453A` |
| Orange | `#FF9500` | `#FF9F0A` |
| Yellow | `#FFCC00` | `#FFD60A` |
| Pink | `#FF2D55` | `#FF375F` |
| Purple | `#AF52DE` | `#BF5AF2` |
| Teal | `#30B0C7` | `#40C8E0` |
| Indigo | `#5856D6` | `#5E5CE6` |

### Background (berlapis)

| Peran | Light | Dark |
|---|---|---|
| Primary (halaman) | `#FFFFFF` | `#000000` |
| Secondary | `#F2F2F7` | `#1C1C1E` |
| Tertiary | `#FFFFFF` | `#2C2C2E` |
| **Grouped primary** (background list) | `#F2F2F7` | `#000000` |
| **Grouped secondary** (kartu/sel list) | `#FFFFFF` | `#1C1C1E` |

Pola khas iOS: **background halaman abu muda `#F2F2F7`, kartu/list putih di atasnya**. Ini paling membedakan dari desain web biasa.

### Teks & pemisah

| Peran | Light | Dark |
|---|---|---|
| Label (utama) | `#000000` | `#FFFFFF` |
| Secondary label | `rgba(60,60,67,0.6)` | `rgba(235,235,245,0.6)` |
| Tertiary label | `rgba(60,60,67,0.3)` | `rgba(235,235,245,0.3)` |
| Separator | `rgba(60,60,67,0.29)` | `rgba(84,84,88,0.6)` |
| Fill (tombol tinted/input) | `rgba(120,120,128,0.12)` | `rgba(120,120,128,0.24)` |

Catatan: teks utama iOS itu **hitam murni**, bukan `gray-900`.

### CSS variables + dark mode otomatis

```css
:root {
  --ios-blue: #007AFF;
  --ios-green: #34C759;
  --ios-red: #FF3B30;
  --bg: #FFFFFF;
  --bg-grouped: #F2F2F7;
  --bg-cell: #FFFFFF;
  --label: #000000;
  --label-secondary: rgba(60,60,67,0.6);
  --separator: rgba(60,60,67,0.29);
  --fill: rgba(120,120,128,0.12);
}
@media (prefers-color-scheme: dark) {
  :root {
    --ios-blue: #0A84FF;
    --ios-green: #30D158;
    --ios-red: #FF453A;
    --bg: #000000;
    --bg-grouped: #000000;
    --bg-cell: #1C1C1E;
    --label: #FFFFFF;
    --label-secondary: rgba(235,235,245,0.6);
    --separator: rgba(84,84,88,0.6);
    --fill: rgba(120,120,128,0.24);
  }
}
```

```js
// tailwind.config.js (extend)
colors: {
  tint: 'var(--ios-blue)',
  ios: { green: 'var(--ios-green)', red: 'var(--ios-red)' },
  bg: 'var(--bg)',
  grouped: 'var(--bg-grouped)',
  cell: 'var(--bg-cell)',
  label: 'var(--label)',
  secondary: 'var(--label-secondary)',
  separator: 'var(--separator)',
  fill: 'var(--fill)',
}
```

---

## 4. Tombol ala iOS

iOS punya 4 gaya utama:

1. **Filled**: background tint, teks putih, radius besar. Untuk aksi utama.
2. **Tinted**: background tint transparan (~15%), teks tint.
3. **Gray**: background `fill`, teks tint.
4. **Plain**: hanya teks berwarna tint, tanpa background. Dipakai di navigation bar ("Selesai", "Batal").

### Ciri khas
- Tinggi minimal **44px** (besar: 50px)
- Radius sekitar **12–14px** (atau `rounded-full` untuk capsule)
- Tanpa shadow, tanpa border, tanpa ring
- Teks 17px semibold
- **Tidak ada hover.** State tekan = opacity turun atau background gelap sedikit

```html
<!-- Filled -->
<button class="btn-filled">Lanjutkan</button>
<!-- Tinted -->
<button class="btn-tinted">Lihat Detail</button>
<!-- Plain -->
<button class="btn-plain">Batal</button>
```

```css
@layer components {
  .btn-filled, .btn-tinted, .btn-plain {
    @apply w-full min-h-[50px] px-5 rounded-[14px] text-body font-semibold
           select-none transition-[opacity,transform] duration-150 outline-none;
    -webkit-tap-highlight-color: transparent;
  }
  .btn-filled  { @apply bg-tint text-white; }
  .btn-tinted  { background: color-mix(in srgb, var(--ios-blue) 15%, transparent); color: var(--ios-blue); }
  .btn-plain   { @apply w-auto bg-transparent text-tint font-normal; }

  .btn-filled:active, .btn-tinted:active { opacity: .6; }
  .btn-plain:active { opacity: .3; }
}
```

Hapus `hover:` dan `focus:ring-*` di semua komponen. Kalau perlu hover untuk desktop, bungkus dengan `@media (hover: hover)`.

---

## 5. Komponen Utama iOS

### Navigation Bar
- Tinggi 44px di bawah status bar
- **Large title** (34px bold) di kiri bawah yang mengecil ke judul tengah 17px semibold saat scroll
- Background: blur translucent, bukan solid
- Tombol kiri "Kembali" dengan chevron + teks tint

### Tab Bar (bawah)
- Tinggi 49px + safe area bawah
- 3–5 tab, ikon 25–28px di atas label 10–11px
- Aktif: warna tint; non-aktif: abu `#8E8E93`
- Background blur + garis separator tipis di atas

### Grouped List (Inset)
Komponen paling "iOS":

```html
<div class="bg-grouped min-h-screen px-4 pt-4">
  <p class="text-footnote uppercase text-secondary px-4 mb-1.5">Akun</p>
  <div class="bg-cell rounded-[10px] overflow-hidden">
    <div class="flex items-center min-h-[44px] pl-4">
      <span class="flex-1 text-body">Profil</span>
      <span class="text-secondary mr-2">Budi</span>
      <svg class="w-4 h-4 mr-3 text-secondary/50" ...><!-- chevron --></svg>
    </div>
    <!-- separator: mulai dari kiri teks, tidak full-width -->
    <div class="ml-4 border-t border-separator"></div>
    <div class="flex items-center min-h-[44px] pl-4">...</div>
  </div>
</div>
```

Ciri: radius 10px, separator 0.5px yang **mulai dari posisi teks**, chevron kanan, tinggi baris min 44px, header section huruf kapital 13px abu.

### Input
- Tinggi 44px, background `fill` atau putih di dalam list
- Radius 10px, tanpa border, tanpa ring biru tebal
- Search bar: background `fill`, radius 10px, ikon kaca pembesar abu

### Toggle (Switch)
Hijau `#34C759`, 51×31px, knob putih bulat dengan shadow lembut.

### Sheet / Modal
- Muncul dari bawah, sudut atas radius **~12–38px**
- Ada grabber kecil (36×5px, abu, rounded-full) di tengah atas
- Background di belakang meredup, bukan gelap pekat

### Alert / Action Sheet
Lebar ~270px, radius 14px, background blur, tombol teks tint dipisah garis tipis.

---

## 6. Radius, Shadow, dan Spacing

- **Radius**: 10px (list/kartu kecil), 12–14px (tombol, kartu), 20–24px (widget besar), sheet lebih besar. Gunakan 1–2 nilai konsisten.
- **Shadow**: hampir tidak ada. iOS memisahkan elemen dengan **warna background dan separator**, bukan shadow. Kalau perlu: `0 1px 3px rgba(0,0,0,0.08)` saja.
- **Spacing**: margin horizontal halaman **16px** (`px-4`), grid 8px. Jarak antar section grouped sekitar 24–35px.
- **Separator**: 0.5px, bukan 1px. Di Tailwind:

```css
.hairline { border-top: 0.5px solid var(--separator); }
```

---

## 7. Efek Blur (Materials)

Navbar dan tab bar iOS translucent:

```html
<header class="fixed top-0 inset-x-0 pt-[env(safe-area-inset-top)]
               bg-white/70 dark:bg-black/60
               backdrop-blur-xl backdrop-saturate-150
               border-b-[0.5px] border-separator">
```

Gunakan `backdrop-saturate-150` atau `180%` supaya warna di belakang tampak hidup seperti iOS.

---

## 8. Pengaturan PWA agar Terasa Native

### `index.html`

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#F2F2F7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png">
```

Gunakan `viewport-fit=cover` dan `env(safe-area-inset-*)` agar konten tidak tertutup notch dan home indicator.

### CSS global

```css
html {
  -webkit-text-size-adjust: 100%;
  -webkit-font-smoothing: antialiased;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;
  background: var(--bg-grouped);
  color: var(--label);
  overscroll-behavior-y: none;            /* hilangkan pull-to-refresh browser */
  -webkit-tap-highlight-color: transparent; /* hilangkan kotak biru saat tap */
  -webkit-touch-callout: none;             /* cegah menu long-press link */
}
button, [role="button"] { user-select: none; touch-action: manipulation; }
input, textarea, select { font-size: 16px; } /* min 16px agar iOS tidak auto-zoom saat fokus */
```

### Padding safe area

```html
<main class="pt-[env(safe-area-inset-top)] pb-[calc(49px+env(safe-area-inset-bottom))]">
```

### Animasi
iOS memakai kurva ala spring, bukan `ease-in-out` biasa:

```js
// tailwind.config.js
transitionTimingFunction: {
  ios: 'cubic-bezier(0.32, 0.72, 0, 1)',
},
```

Pakai `duration-300 ease-ios` untuk transisi halaman dan sheet. Untuk press state cukup 100–150ms.

---

## 9. Ikon

SF Symbols tidak bisa dipakai langsung di web. Alternatif yang mirip:

- **Lucide** (stroke 1.5–1.75): paling mudah
- **Ionicons** (versi outline): memang berasal dari ekosistem iOS
- **Phosphor** (regular)
- **Heroicons** outline

Tips: stroke tipis (1.5–2px), ukuran 22–28px, warna mengikuti tint atau abu `#8E8E93`. Hindari ikon solid tebal di semua tempat.

---

## 10. Checklist Cepat

- [ ] Font diganti ke system stack (`-apple-system`)
- [ ] Body 17px, bukan 16px / 14px
- [ ] Palet warna diganti ke warna sistem iOS (`#007AFF`, `#34C759`, `#FF3B30`, dll.)
- [ ] Background halaman `#F2F2F7`, kartu putih (grouped style)
- [ ] Teks utama hitam/putih murni, sekunder pakai `rgba` transparan
- [ ] Tombol tinggi ≥ 44px, radius 12–14px, tanpa shadow/ring/border
- [ ] Semua `hover:` dan `focus:ring` dihapus, diganti `active:opacity-60`
- [ ] Separator 0.5px dan mulai dari kiri teks
- [ ] Navbar & tab bar memakai blur translucent
- [ ] Large title yang mengecil saat scroll
- [ ] Safe area (`env(safe-area-inset-*)`) sudah dipakai
- [ ] Input ≥ 16px agar tidak ter-zoom
- [ ] Dark mode memakai warna elevated iOS (`#000` → `#1C1C1E` → `#2C2C2E`)
- [ ] Ikon outline tipis, konsisten

---

## 11. Referensi

- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- Typography (HIG): https://developer.apple.com/design/human-interface-guidelines/typography
- Color (HIG): https://developer.apple.com/design/human-interface-guidelines/color
- Apple Design Resources (Figma/Sketch UI kit): https://developer.apple.com/design/resources/

> Catatan: nilai warna dan ukuran di atas adalah nilai umum iOS yang sering dipakai. Apple memperbarui HIG dari waktu ke waktu (misalnya gaya "Liquid Glass" di iOS terbaru), jadi cek HIG resmi untuk detail versi terkini.