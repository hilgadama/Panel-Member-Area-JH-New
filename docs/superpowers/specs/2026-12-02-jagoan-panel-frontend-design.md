# Jagoan Panel: frontend mandiri dengan data contoh

Tanggal: 2 Des 2026. Status: menunggu persetujuan. Belum di-commit (permintaan pemilik: jangan commit dulu).

## Maksud dan alasan

Desain member area baru Jagoan Hosting sudah selesai di canvas (12 artboard). Tim IT butuh sesuatu yang bisa dijalankan, diklik, dan dijadikan dasar, karena panel buatan mereka sekarang terlihat generik dan kebutuhan mendesak. Frontend ini dibangun **mandiri dengan data contoh**: semua halaman yang sudah didesain berjalan di desktop dan HP, tanpa backend. Tim IT kemudian mengganti data contoh dengan API asli dan memakai komponennya.

Pemilik juga akan memakai hasilnya sebagai dasar vibe coding berikutnya, jadi struktur dan nama harus mudah dibaca dan diubah.

## Cakupan

Halaman (rute), sesuai artboard di canvas:

| Rute | Halaman | Artboard |
|---|---|---|
| `/masuk` | Login, gaya latar hitam + kartu putih | Login, Login-Mobile |
| `/daftar` | Registrasi manual + SSO Google | Register, Register-Mobile |
| `/` | Ringkasan: kondisi 1 (belum punya layanan) dan kondisi 2 (sudah punya) | Main, Mobile-Baru, Home-Aktif, Mobile-Aktif |
| `/hosting/:id/aplikasi` | Detail hosting, tab Website & aplikasi, sidebar ringkas otomatis | Hosting-Detail |
| `/pesan` | Form order: paket, durasi (radio), domain (tab), tambahan | Order-Konfigurasi, Order-Mobile |
| `/pesan/akun` | Langkah akun setelah Lanjutkan | Order-Akun |

Pendukung di semua halaman panel: sidebar bisa diringkas, menu kedua yang meringkas sidebar utama otomatis, bottom nav di HP, pencarian ⌘K (tombol saja), tema Terang/Gelap/Auto, chat CS mengambang.

## Tujuan, bukan tujuan, kegagalan

**Tujuan**
- Setiap artboard punya halaman yang terlihat sama (token, radius, spasi, tipografi, ilustrasi) di 1440px dan 390px.
- Semua interaksi yang ada di canvas berjalan: tema, sidebar, chat, filter layanan, durasi dan domain di form order beserta ringkasan harganya, validasi login dan registrasi.
- Seluruh teks berbahasa Indonesia dengan "kamu".
- Data lewat satu lapisan yang rapi supaya mudah diganti API asli.

**Bukan tujuan**
- Login, pembayaran, SSO Google, dan chat yang sungguhan. Semuanya tiruan.
- Backend, database, deployment.
- Halaman yang belum didesain: Tagihan, daftar Domain, Tiket, Profil & keamanan, Integrasi, dan sub-halaman hosting selain Website & aplikasi (Database, FTP, dll.). Link ke sana membuka halaman kosong bertuliskan belum dibuat.
- Langkah pembayaran setelah `/pesan/akun`, karena belum didesain.
- Multi-bahasa (i18n).

**Kegagalan walau tampak jalan**
- Ada warna atau ukuran mentah (`#EC652A`, `p-[13px]`, `text-[15px]`) di komponen.
- Ada kata "Anda" atau istilah Inggris campur di UI.
- Ada scroll horizontal pada halaman di lebar 360px, tombol ikon tanpa label, atau fokus keyboard yang hilang.
- Tampilan melenceng dari artboard tanpa disadari.

## Batasan yang sudah ditetapkan

Dari percakapan sebelumnya: Tailwind CSS v4; Karla saja dengan ukuran 32/20/16/14/12 dan default 14px; token dan radius Jagoan UI; oranye `#EC652A` untuk tombol; tema Terang, Gelap, Auto; sidebar bisa diringkas dan otomatis meringkas saat ada menu kedua; chat CS mengambang di kanan bawah; bahasa "kamu"; form order selalu tema terang tanpa indikator langkah; mobile-first.

## Pendekatan

Pemilik memilih **frontend mandiri dengan data contoh** (bukan mengikuti stack tim IT, yang belum diketahui). Di dalam pilihan itu, pertimbangannya:

| Opsi | Kelebihan | Kekurangan |
|---|---|---|
| **1. Vite + React + TypeScript + React Router** (dipilih) | Cepat dijalankan, tanpa server, mudah dipindah ke stack lain karena hanya komponen dan token | Tidak ada server rendering |
| 2. Next.js | Rute berbasis folder, siap server | Lebih berat, memaksa keputusan server yang belum perlu |
| 3. HTML statis + Alpine | Paling ringan | Tidak bisa dijadikan dasar komponen yang dipakai tim IT |

Keputusan teknis lain (**pilihan saya**, bukan kesepakatan pemilik):
- **Bahasa:** TypeScript, mode ketat.
- **Gaya:** Tailwind v4 memakai `tailwind.css` dari design system. Palet bawaan Tailwind dimatikan, jadi hanya warna token yang bisa dipakai.
- **Ikon:** `lucide-react` (set yang dirujuk di README design system, mirip ikon di canvas).
- **Font:** `@fontsource-variable/karla`, di-host sendiri (bukan Google Fonts) agar tidak ada permintaan ke luar.
- **Form dan validasi:** state biasa plus fungsi validasi murni di `src/lib/validators.ts` (tanpa react-hook-form atau zod). Logikanya sudah teruji sebagai prototipe di canvas.
- **Data:** antarmuka `PanelApi` bertipe, dengan `mockApi` yang mengembalikan Promise dengan jeda kecil. Skenario Home dipilih lewat `?skenario=baru|aktif` agar kedua kondisi bisa dilihat.
- **Harga:** fungsi murni `quoteOrder()` dengan unit test.
- **Pengujian:** Vitest + Testing Library untuk validator, harga, dan interaksi kunci; satu tes yang gagal bila ada kata "Anda" di `src`.
- **Lokasi:** folder `app/` di repo ini.

## Rancangan

**Struktur**
```
app/
  src/
    styles/  theme.css (salinan tailwind.css), index.css
    components/ui/      Button, Field, Select, Switch, Badge, Card, Banner, Tabs,
                        RadioCard, ProgressBar, Logo, Illustration*
    components/layout/  AuthLayout, AppShell, Sidebar, SubNav, Topbar, BottomNav,
                        OrderLayout, ChatWidget, ThemeSwitch
    pages/  Login, Register, Ringkasan(Baru|Aktif), HostingAplikasi,
            OrderPaket, OrderAkun, BelumDibuat
    api/    types.ts, PanelApi.ts, mockApi.ts, fixtures.ts
    lib/    validators.ts, quote.ts, format.ts (rupiah, tanggal)
    theme/  ThemeProvider (light|dark|auto, disimpan di localStorage)
```

**Tema:** `data-theme` di `<html>` untuk pilihan eksplisit; tanpa atribut berarti Auto (ikut sistem). Halaman login memakai pembungkus gelap dan kartu putih, jadi `tailwind.css` perlu aturan `[data-theme="light"]` agar tema terang bisa dipasang di dalam area gelap.

**Layout:** `AppShell` memegang sidebar utama (240px atau ringkas 56px), menu kedua opsional (232px), topbar, bottom nav di bawah `md`, dan chat. Saat sebuah halaman menyediakan menu kedua, sidebar utama meringkas sendiri tetapi tetap bisa dibuka manual.

**Visual aset:** logo (WebP resmi), ilustrasi kartu (SVG inline: hosting, domain, VPS, AI Builder), latar login (garis punggung gunung dibuat oleh skrip menjadi SVG statis).

**Keluarannya adalah tiga hal:** aplikasi yang berjalan (`npm run dev`), `npm test` dan `npm run build` yang hijau, dan README singkat berisi cara mengganti `mockApi` dengan API asli.

## Celah yang ditemukan sebelum membangun

1. **Token belum lengkap.** Canvas memakai tujuh variabel yang tidak ada di `tokens.json`: `hover` (lapisan hover), `line-2` (border sedang untuk tombol sekunder), `online` (titik hijau CS), `ring`, `shadow-btn`, `shadow-item`, `shadow-pop`. Nama lain di canvas (`brand`, `ok`, `crit`, `muted`, dst.) padanannya ada dengan nama berbeda (`brand-500`, `success`, `critical`, `ink-muted`, dst.). **Pilihan saya:** tambahkan token yang kurang ke `tokens.json`, bangun ulang `tailwind.css`, dan pakai nama token di kode.
2. `tailwind.css` belum mendukung tema terang bersarang (di atas).
3. Beberapa teks di canvas adalah contoh (harga per durasi, isi Kabar terbaru, paket Superstar). Di kode semuanya masuk ke `fixtures.ts`, mudah diganti.

## Yang diserahkan ke pembangun

Penamaan berkas dan komponen, pembagian komponen kecil, detail animasi (sesuai README: 150–200ms, hormati reduced-motion), urutan pengerjaan per halaman, dan cara membandingkan hasil dengan artboard.

## Pemeriksaan oleh pembangun (saya baca sebagai pembangun)

- Apakah ada yang tidak bisa dibangun tanpa bertanya? Tidak ada. Satu-satunya yang berbeda dari canvas adalah token (celah 1), dan jalan keluarnya sudah ditulis.
- Apakah sumbernya cukup? Ya: 12 artboard, generator Python (`gen_canvas.py`, `gen_order.py`, `gen_auth.py`) yang menunjukkan struktur persisnya, `tokens.json`, dan README.
- Risiko: tampilan bisa meleset karena artboard memakai CSS sendiri, bukan Tailwind. Penangkalnya: bandingkan di 1440px dan 390px setiap halaman sebelum dianggap selesai.
