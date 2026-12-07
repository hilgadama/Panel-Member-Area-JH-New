Fondasi visual untuk **Jagoan Panel**, member area baru Jagoan Hosting. Identitas (warna, font, nada bahasa) dari jagoanhosting.com; susunan komponen mengikuti hPanel Hostinger; rasa dashboard terinspirasi Linear: app shell tenang, hairline, padat, dengan oranye sebagai aksen. Dibangun dengan **Tailwind CSS v4**, mobile-first, dengan tema light (default) dan dark. Semua pasangan teks dan latar sudah dicek minimal 4,5:1 (WCAG AA) di kedua tema.

## Prinsip

- **Status dulu, dekorasi tidak ada.** Warna dipakai untuk memberi tahu sesuatu (aksi utama, status layanan), bukan untuk menghias. Satu area tampilan cukup punya satu tombol primer.
- **Tenang dan hangat.** Netral sedikit hangat (`canvas`, `line`, `ink-muted` condong ke oranye) supaya tidak terasa template SaaS abu-abu dingin.
- **Padat tapi bernapas.** Teks default 14px, spasi basis 4px, kartu datar dengan border tipis.
- **Mobile setara desktop.** Setiap halaman dirancang mulai dari layar 360px, lalu melebar.

## Bahasa dan nada

Ikuti gaya bahasa jagoanhosting.com: santai, akrab, langsung ke manfaat. Contoh dari situs: "Bikin brand makin mudah dikenal", "Tinggal klik, server langsung jadi!".

- **Sapa pelanggan dengan "kamu", tidak pernah "Anda".** Kepemilikan pakai "-mu" atau "kamu": "Layananmu", "Tagihan kamu", "Domain kamu".
- Brand menyebut dirinya "kami". Sapaan komunitas di pengumuman: "Sobat Jagoan".
- Tulis dari sisi pelanggan: "Arahkan domain ke website", bukan "Edit nameserver". Istilah teknis boleh muncul sebagai teks sekunder di `ink-muted`.
- Label tombol adalah kata kerja yang menyebut hasilnya: "Bayar sekarang", "Perpanjang 1 tahun", "Buat email". Hindari "Submit", "OK", "Proses".
- Pesan error menjelaskan apa yang salah dan cara memperbaikinya, tanpa menyalahkan: "Nama domain ini sudah dipakai. Coba ekstensi .co.id atau .id."
- Pakai Bahasa Indonesia untuk semua label menu dan tombol. Jangan campur "Quick Search", "My Domain", "Register". Istilah yang memang dikenal pelanggan tetap boleh: domain, hosting, VPS, email, DNS, SSL.
- Format: tanggal `5 Des 2026`, jam `14.30 WIB`, uang `Rp 300.000` (spasi setelah Rp, titik ribuan, sama dengan situs: "Rp 25.000/bln"), ukuran `6,4 GB` (koma desimal).
- Sentence case untuk judul dan tombol. Kapital penuh hanya lewat style `overline`.
- Tanpa emoji di UI.

| Hindari | Pakai |
|---|---|
| Anda memiliki 3 invoice belum dibayar | Kamu punya 3 tagihan yang belum dibayar |
| Silakan lakukan pembayaran untuk menghindari gangguan layanan | Bayar sebelum 5 Des supaya websitemu tetap online |
| Data berhasil disimpan | Perubahan DNS tersimpan. Biasanya aktif dalam 5–30 menit |
| Tidak ada data | Belum ada VPS. Butuh server sendiri? Mulai dari Rp 100.000/bln |

## Warna

Light adalah tema default. Dark tersedia sebagai pilihan pengguna (`data-theme="dark"` di `<html>`).

**Brand**
- `brand-500` adalah oranye Jagoan Hosting (#EC652A, sama dengan logo) dan **fill tombol primer**, dengan teks `on-brand`. Juga untuk ikon nav aktif, progress bar, dan aksen ilustrasi. Catatan aksesibilitas: teks putih di atasnya 3,25:1, di bawah AA untuk teks 14px. Ini pilihan brand yang disengaja: pakai bobot 700, label pendek, jangan untuk teks panjang.
- `brand-600` untuk hover dan pressed tombol primer.
- `brand-700` untuk teks link, tombol outline/text, dan focus ring di tema light.
- `brand-100` dan `brand-200` hanya untuk ilustrasi (bidang peach dan garis putus-putus oranye).
- `brand-50` untuk latar item navigasi aktif, banner promo, dan kartu terpilih, dengan teks `ink` atau `brand-700`. Border-nya `brand-200`.

**Permukaan dan teks**
- App shell (di belakang sidebar) `canvas`; panel konten, kartu, modal, chat `surface`; header tabel, hover baris, dan sumur ilustrasi `surface-subtle`. Sidebar punya latar sendiri `sidebar` (lebih gelap dari `sidebar-sub`, menu kedua di sebelahnya), dengan token `sidebar-ink`, `sidebar-muted`, `sidebar-hover` (oranye transparan), `sidebar-active`, `sidebar-child`. Kartu produk memakai `tint-peach/cream/mint/sky`; satu kartu aksen gelap `card-dark` (teks `on-card-dark`) per halaman.
- Divider dan border kartu `line`. Border kontrol form (input, checkbox, select, tombol outline netral) `line-strong` karena harus 3:1.
- Teks utama `ink`, teks pendukung `ink-secondary`, metadata dan helper `ink-muted`. Ketiganya aman di `canvas`, `surface`, `surface-subtle`, dan semua latar `*-subtle`.

**Status**
- Setiap status punya tiga token: teks/ikon (`success`), latar (`success-subtle`), border (`success-border`). Sama untuk `warning`, `critical`, `info`.
- Status tidak pernah hanya warna. Selalu ada kata ("Aktif", "Jatuh tempo", "Suspend") dan bila perlu ikon. Hijau dan merah di tema ini hanya berbeda 1,3:1 dalam terang, jadi teksnya wajib.
- Merah promo situs utama (#DF2424) tidak dipakai di panel. Di panel, merah hanya berarti masalah atau aksi destruktif.
- `whatsapp` hanya untuk ikon kanal WhatsApp di chat support.

| Pasangan | Light | Dark |
|---|---|---|
| `ink` di `surface` | 14,7:1 | 15,9:1 |
| `ink-muted` di `canvas` | 5,4:1 | 6,4:1 |
| `on-brand` di `brand-500` | 3,25:1 (pilihan brand) | 6,67:1 |
| `brand-700` di `surface` | 5,34:1 | 7,63:1 |
| `success` di `success-subtle` | 5,32:1 | 7,44:1 |
| `warning` di `warning-subtle` | 4,93:1 | 8,29:1 |
| `critical` di `critical-subtle` | 5,14:1 | 5,73:1 |
| `info` di `info-subtle` | 5,38:1 | 6,63:1 |

## Tipografi

Satu keluarga: **Karla** (Google Fonts, bobot 400, 500, 600, 700). Lima ukuran saja: 32, 20, 16, 14, 12. **Ukuran default teks adalah 14px (`body`).**

| Style | Ukuran / line height | Bobot | Dipakai untuk |
|---|---|---|---|
| `display` | 32 / 40 | 700 | Judul halaman (≥ md), satu per halaman |
| `heading` | 20 / 28 | 700 | Judul section, modal, halaman detail (≥ md) |
| `display-mobile` | 20 / 28 | 700 | Judul halaman di mobile |
| `heading-mobile` | 16 / 24 | 700 | Judul section di mobile |
| `title` | 16 / 24 | 600 | Judul kartu |
| `body-lg` | 16 / 24 | 400 | Paragraf penjelasan panjang |
| `body` | 14 / 20 | 400 | **Default** semua teks UI |
| `body-medium` | 14 / 20 | 500 | Navigasi, tab |
| `label` | 14 / 20 | 600 | Label form, teks kunci di tabel |
| `button` | 14 / 20 | 700 | Tombol sm dan md |
| `button-lg` | 16 / 24 | 700 | Tombol lg |
| `input-mobile` | 16 / 24 | 400 | Isi input di mobile (cegah zoom iOS) |
| `caption` | 12 / 16 | 400 | Helper, metadata, timestamp |
| `caption-strong` | 12 / 16 | 700 | Badge status, counter |
| `overline` | 12 / 16 | 700, +0.06em, kapital | Label grup sidebar, header kolom |

- Muat Karla dengan `https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600;700&display=swap`, selalu dengan fallback `font-sans`.
- Angka yang berbaris (tabel, tagihan, pemakaian) pakai `tabular-nums`.
- Nilai teknis yang disalin atau diketik persis (IP, nameserver, record DNS, token, docker image, environment variables) pakai `mono` atau `mono-sm`. Ini font monospace bawaan sistem, bukan webfont, jadi tidak menambah beban muat. Nilai yang bisa disalin selalu punya tombol salin.
- Jangan membuat ukuran di luar lima ukuran ini. Butuh penekanan? Naikkan bobot, bukan ukuran.

## Responsive dan mobile

Mobile-first. Breakpoint sama dengan default Tailwind: `bp-sm` 640, `bp-md` 768, `bp-lg` 1024, `bp-xl` 1280, `bp-2xl` 1536. Uji minimal di 360, 768, 1024, dan 1440px.

| | Mobile (< 768) | Tablet (768–1023) | Desktop (≥ 1024) |
|---|---|---|---|
| Navigasi | Topbar `topbar-height-mobile` + bottom nav `bottom-nav-height` (5 item: Beranda, Layanan, Pesan, Tagihan, Menu) | Topbar + sidebar sebagai drawer | Sidebar tetap `sidebar-width`, topbar `topbar-height` |
| Padding halaman | `page-padding-mobile` 16 | `page-padding` 24 | `page-padding` 24 |
| Padding kartu | `card-padding-mobile` 16 | `card-padding` 24 | `card-padding` 24 |
| Grid kartu | 1 kolom, gap 12 | 2 kolom, gap 16 | 2–3 kolom, gap 20; Home dua kolom ≥ xl |
| Judul | `display-mobile`, `heading-mobile` | `display`, `heading` | `display`, `heading` |
| Tombol dan input | `control-lg` 48, input `input-mobile` 16px | `control-md` 40 | `control-md` 40 (`control-sm` di toolbar) |
| Tabel | Berubah jadi list kartu: nama + status di baris 1, metadata di baris 2, aksi di menu titik tiga | Tabel dengan kolom prioritas | Tabel penuh |
| Modal | Bottom sheet penuh lebar, `radius-lg` di sudut atas | Modal tengah | Modal tengah |
| Banner | Ikon + teks di atas, tombol penuh lebar di bawah | Satu baris | Satu baris |

- Area sentuh minimal `control-touch` 44px, jarak antar target minimal 8px.
- Bottom nav dan elemen fixed lain menambahkan `env(safe-area-inset-bottom)`.
- Tombol aksi utama di form panjang menempel di bawah layar (sticky) di mobile.
- Tidak ada scroll horizontal di level halaman. Yang boleh scroll horizontal hanya tabel di dalam wadahnya sendiri dan tab bar.

## Spasi, ukuran, radius, elevasi

- Spasi basis 4px: `space-1` 4, `space-2` 8, `space-3` 12, `space-4` 16, `space-5` 20, `space-6` 24, `space-8` 32, `space-10` 40, `space-12` 48. Di Tailwind, `p-4` = 16px.
- Tinggi kontrol: `control-sm` 32, `control-md` 40, `control-lg` 48 (sama dengan hPanel).
- Radius lembut dan konsentris: `radius-xs` 6 (checkbox, tombol sm), `radius-sm` 10 (tombol, input, banner, item nav, sumur ilustrasi), `radius-md` 12 (dropdown, toast, tile ikon, panel konten), `radius-lg` 18 (kartu, panel chat), `radius-xl` 22 (modal, sheet), `radius-pill` (badge, chip, segmented tema, avatar, tombol chat). Elemen di dalam elemen lain memakai radius luar dikurangi jaraknya, supaya sudutnya sejajar.
- Kartu diam: border `line`, tanpa bayangan. `shadow-raised` untuk kartu yang bisa diklik saat hover; `shadow-overlay` untuk dropdown, popover, command menu ⌘K, toast; `shadow-modal` untuk modal dan sheet.
- Fokus keyboard: outline 2px `brand-600` (dark: `brand-500`) dengan jarak 2px (`focus-ring`). Jangan menghapus outline tanpa pengganti.

## Komponen dasar

Ukuran tinggi mengikuti hPanel (tombol 32/40/48px, input 40px); sudut lebih lembut dari hPanel sesuai skala radius di atas.

### Button

Hierarki praktis: **primary** satu per halaman (tidak pernah di dalam baris tabel atau daftar); **secondary** untuk aksi lain dan aksi per baris; **ghost** untuk Batal, Tutup, dan aksi tersier; **icon** (`IconButton`) hanya dengan label; **danger** hanya di dialog konfirmasi hapus; `onDark` hanya di atas `card-dark`.

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Primary | Fill `brand-500`, teks `on-brand`, highlight tipis `shadow-raised`, hover `brand-600` | Satu aksi utama per area: Bayar sekarang, Pesan, Simpan |
| Outline | Latar `surface`, border 1px `brand-600`, teks `brand-700`, hover `brand-50` | Aksi kedua yang tetap penting: Kelola, Perpanjang |
| Secondary | Latar `surface`, border 1px `line-strong`, teks `ink`, hover `surface-subtle` | Aksi netral: Batal, Filter, Ekspor |
| Text | Tanpa latar, teks `brand-700`, hover `brand-50` | Lihat semua, Ubah, aksi di header kartu |
| Danger | Fill `critical`, teks `on-critical` | Hapus, Batalkan layanan. Selalu lewat konfirmasi |
| Icon | Kotak sama sisi, varian Secondary atau Text, wajib `aria-label` | Tutup, menu titik tiga, salin |

- Ukuran: sm 32 (padding x 12, `button`), md 40 (padding x 16, `button`, default desktop), lg 48 (padding x 20, `button-lg`, default mobile dan checkout).
- Sudut `radius-sm` 10px (sm: `radius-xs` 6px). Ikon `icon-sm` di kiri label dengan jarak 8px.
- Loading: label tetap, spinner menggantikan ikon kiri, tombol tidak bisa diklik ulang. Disabled: latar `surface-subtle`, teks `ink-muted`, tanpa border berwarna.
- Di mobile, tombol aksi utama form dan banner penuh lebar.

### Card

- Latar `surface`, border 1px `line`, sudut `radius-lg` 18px, padding `card-padding` (mobile `card-padding-mobile`). Kartu produk punya sumur ilustrasi di atas: latar `surface-subtle`, sudut `radius-sm`, berjarak 8px dari tepi kartu.
- Header: tile ikon produk `icon-tile` 40px (latar `brand-50`, ikon `brand-500`, sudut `radius-md`) + judul `title` + keterangan `caption` di `ink-muted`; aksi `Text` button di kanan ("Lihat semua").
- Isi kartu adalah daftar baris dengan divider `line`, bukan kartu di dalam kartu. Baris yang bisa diklik dapat hover `surface-subtle`.
- Kartu dengan data kosong menampilkan empty state ringkas di dalam kartu (ilustrasi kecil, satu kalimat, satu tombol Outline), atau disembunyikan di Home bila pelanggan belum punya produk itu.
- Varian **Promo/Upsell**: latar `brand-50`, border `brand-200`, ilustrasi di kanan. Maksimal satu per halaman.
- Varian **Terpilih** (pilih paket, pilih metode bayar): border 2px `brand-600`, latar `brand-50`.

### Banner

- Penuh lebar di area konten, sudut `radius-sm` 10px, padding 12×16, border 1px `*-border`, latar `*-subtle`.
- Isi: ikon status `icon-md` di kiri (warna status), judul `label` + deskripsi `body` di `ink-secondary`, aksi di kanan.
- Varian: `info`, `success`, `warning`, `critical`, dan `brand` (pengumuman, fitur baru).
- Aksi utama pakai Primary button size sm/md (mis. "Bayar sekarang"); aksi tambahan pakai Text button.
- Banner yang terkait uang atau layanan berhenti (tagihan jatuh tempo, suspend) **tidak bisa ditutup**. Banner informasi dan pengumuman boleh punya tombol tutup (Icon button).
- Di mobile: ikon dan teks di atas, tombol penuh lebar di bawah.
- Maksimal dua banner bertumpuk. Lebih dari itu, gabungkan jadi satu ringkasan ("3 hal perlu kamu urus") yang mengarah ke daftar.

## Aset dan ikon

Gabungan dua sumber: gaya ikon garis hPanel, warna dan aksen dari jagoanhosting.com.

- **Ikon UI:** outline, grid 24px, stroke 1.5–1.75, sudut membulat, seperti ikon hPanel. Pakai Lucide sebagai set dasar (tersedia untuk React/Vue dan SVG). Ikon mengikuti warna teks di sebelahnya; ikon aktif di nav `brand-700`. Tidak ada set ikon resmi JH di sumber yang dibaca, jadi Lucide adalah pengganti sementara.
- **Ikon produk** (Domain, Hosting, VPS, Email, SSL, AI Builder): ikon garis di dalam tile `icon-tile` berlatar `brand-50`, ikon `brand-500`. Satu ikon tetap per produk, dipakai sama di sidebar, kartu, order, dan tagihan.
- **Ilustrasi** (kartu produk, empty state, onboarding, promo): potongan UI yang disederhanakan, bukan gambar orang atau benda. Bahan: bidang `surface` dengan garis `line`, garis putus-putus abu (`line`) atau oranye (`brand-200`), bar skeleton abu (`surface-subtle`/`line`) dan peach (`brand-100`), satu atau dua titik fokus solid `brand-500` (tombol +, gembok, kursor). Ditaruh di sumur `surface-subtle` di bagian atas kartu. SVG inline, garis 1.5px, tanpa gradien, tanpa bayangan.
- **Logo** (grup aset Logos, file resmi dalam format WebP transparan):
  - `jagoan-hosting-logo.webp` (2000×607): logo penuh untuk latar terang (`canvas`, `surface`).
  - `jagoan-hosting-logo-dark-bg.webp` (2000×607): wordmark putih untuk latar gelap (tema dark, sidebar gelap).
  - `jagoan-hosting-mark.webp` (607×607): ikon "Jh" saja untuk favicon, sidebar ringkas, topbar mobile, dan avatar notifikasi sistem.
  - Tinggi minimum logo penuh 32px, ikon "Jh" 24px. Sisakan ruang kosong minimal seperempat tinggi logo di sekelilingnya. Jangan mengubah warna, meregangkan, memberi bayangan, atau menaruh logo penuh di atas oranye.
  - Selalu beri `alt="Jagoan Hosting"` pada logo yang berfungsi sebagai link ke Ringkasan.
- Format: SVG untuk ikon UI dan ilustrasi; WebP untuk logo, foto, dan gambar raster lain. Ikon dekoratif `aria-hidden="true"`.

## Tailwind CSS

Panel dibangun dengan **Tailwind CSS v4**. Tema siap pakai ada di `project/tailwind.css`, diturunkan dari `project/tokens.json`:

- Warna menjadi utilitas dengan nama token: `bg-canvas`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line`, `bg-brand-600`, `text-on-brand`, `bg-warning-subtle`, `border-warning-border`. Palet bawaan Tailwind dimatikan, jadi `bg-orange-500` atau `text-gray-600` tidak tersedia.
- Ukuran teks memakai nama style: `text-display`, `text-heading`, `text-title`, `text-body`, `text-label`, `text-button`, `text-caption`, `text-overline`. Masing-masing sudah membawa line height dan bobot.
- Radius: `rounded-xs` 6, `rounded-sm` 10, `rounded-md` 12, `rounded-lg` 18, `rounded-xl` 22, `rounded-pill`. Bayangan: `shadow-raised`, `shadow-overlay`, `shadow-modal`.
- Breakpoint: `sm:` `md:` `lg:` `xl:` `2xl:`, mobile-first. Contoh judul halaman: `text-display-mobile md:text-display`.
- Tema: `data-theme="light"` atau `data-theme="dark"` di `<html>` untuk pilihan pengguna; tanpa atribut = Auto (ikut sistem). Warna semantik berganti otomatis, jadi jangan menulis `dark:bg-...` untuk warna yang sudah punya token. Ubah token di `tokens.json`, lalu jalankan `design-system/build-tailwind.py` untuk membuat ulang `tailwind.css`.
- Jangan menulis nilai mentah (`bg-[#EC652A]`, `p-[13px]`). Kalau butuh nilai baru, tambahkan token dulu.
- Pola berulang (tombol, kartu, banner) dibungkus jadi komponen, bukan disalin sebagai rangkaian class.

Contoh tombol primer: `inline-flex h-10 items-center gap-2 rounded-sm bg-brand-500 px-4 text-button text-on-brand shadow-raised hover:bg-brand-600 max-md:h-12 max-md:w-full`.

## App shell, sidebar, tema, chat

- **App shell:** latar `canvas`. Sidebar utama di kiri tanpa latar sendiri. Konten duduk di panel `surface` dengan border `line`, sudut `radius-md`, berjarak 8px dari tepi jendela. Topbar ada di dalam panel konten (breadcrumb kiri, notifikasi dan avatar kanan), setinggi `topbar-height`.
- **Sidebar utama:** `sidebar-width` 240px. Isi dari atas: logo + tombol ringkas, pencarian ⌘K, tombol Pesan layanan (`brand-50`, teks `brand-700`), menu Layanan, menu Akun, lalu di bawah: pilihan tema dan tombol ringkas. Item nav setinggi 32px, aktif = latar `surface` + border `line` + ikon `brand-500`.
- **Ringkas otomatis:** halaman yang punya menu kedua (detail hosting, detail domain) meringkas sidebar utama menjadi rail ikon `sidebar-collapsed` 56px, lalu menampilkan menu kedua `subnav-width` 232px di sebelahnya, berisi pemilih layanan, kolom cari menu, dan daftar menu. Pengguna tetap bisa membuka sidebar utama lewat tombol di rail. Di rail, setiap ikon punya tooltip dan `aria-label`.
- **Tema:** tiga pilihan di segmented control (Terang, Gelap, Auto). Auto mengikuti sistem dan menjadi default. Pilihan disimpan per pengguna.
- **Chat CS:** tombol bulat `chat-fab` 52px berwarna `brand-500` di pojok kanan bawah, dengan titik hijau saat CS online. Membuka panel `chat-panel-width` 360px (sudut `radius-lg`, `shadow-overlay`) berisi status CS, percakapan, dan kolom pesan. Di HP tombolnya berada 16px di atas bottom nav dan panelnya menjadi sheet penuh lebar. Ini solusi sementara sebelum chat terintegrasi penuh.

## Gerak

- Transisi warna dan border 150–200ms ease-out. Dropdown dan toast masuk 200ms, keluar 150ms. Bottom sheet 250ms.
- Hormati `prefers-reduced-motion`: animasi yang tidak esensial dimatikan.
- Skeleton loading untuk data yang dimuat lebih dari 300ms. Jangan spinner di tengah halaman kosong.

---

## Consuming this system (generated — do not edit)

Every path named below is under `project/` in this design system: read `project/api/tokens.md`, not `api/tokens.md`.

This system ships tokens and assets, no components: take colours, type and fonts from the tokens card below for any page, deck or mock-up; a Slides deck or Design canvas also takes `tokens.json` by file path (that type’s SKILL.md says how). On a Design canvas, also copy `tokens.css` to `project/ds/<folder>/tokens.css` in the call that installs this system, and link it in each artboard that uses this system, right after the `support.js` line and before the system’s other stylesheets: `<link rel="stylesheet" href="ds/<folder>/tokens.css">` (with one `../` in front for each folder the artboard is in).

**Read, per thing:** token values: `api/tokens.md`; stored assets and their paths: `api/assets/<Group>.md`. After this README, fetch the cards and fonts you need in ONE message as parallel calls — none depends on another.

**Two rules.** Before you use a thing — a component, a token group, an icon, an asset — read its card from the index below; a value you did not read from a card is a guess. `tokens.json`, `manifest.json` and `design-system.json` are sources for tools: hand them over. `assets/<Group>/README.md` is the long-form second read a card links to; `SKILL.md` and `artifact-type/` beside them are authoring guidance, not needed to consume the system.

## Index (generated — do not edit)

**Tokens**

- `api/tokens.md` — Every token: surface, text, fill, palette, type, spacing, radius, shadow, font-weight, size, breakpoint. (16.0k)

**Icons and assets**

- `api/assets/Logos.md` — 3 files, by asset id. (1.4k)
