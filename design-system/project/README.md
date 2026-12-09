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
- Judul dan kalimat memakai sentence case. **Label tombol dan judul kolom tabel memakai Kapital Di Awal Kata** ("Bayar Sekarang", "Nama Website"); komponen `Button` dan `DataList` sudah menerapkannya otomatis. Kapital penuh hanya lewat style `overline`.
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
- `brand-500` adalah oranye Jagoan Hosting (#EC652A, sama dengan logo) dan **fill tombol primer**, dengan teks `on-brand` yang **selalu putih**. Oranye dan tulisan putihnya sama di tema terang dan gelap. Juga untuk ikon nav aktif, progress bar, dan aksen ilustrasi. Catatan aksesibilitas: teks putih di atasnya 3,25:1, di bawah AA untuk teks 14px. Ini pilihan brand yang disengaja: pakai bobot 700, label pendek, jangan untuk teks panjang.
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
| `on-brand` (putih) di `brand-500` | 3,25:1 (pilihan brand) | 3,25:1 (sama) |
| `brand-700` di `surface` | 5,34:1 | 7,63:1 |
| `success` di `success-subtle` | 5,32:1 | 7,44:1 |
| `warning` di `warning-subtle` | 4,93:1 | 8,29:1 |
| `critical` di `critical-subtle` | 5,14:1 | 5,73:1 |
| `info` di `info-subtle` | 5,38:1 | 6,63:1 |

## Tipografi

Satu keluarga untuk **semua** teks, termasuk nilai teknis: **Karla** (variable font, dipakai bobot 400–700). Skala ukuran: 56, 38, 32, 24, 20, 16, 14, 12. **Ukuran default teks adalah 14px (`body`).**

| Style | Ukuran / line height | Bobot | Dipakai untuk |
|---|---|---|---|
| `display-xl` | 56 / 56 | 700, -0.02em | Angka atau kata besar di halaman khusus (galat, sambutan) |
| `hero` | 38 / 46 | 700, -0.01em | Judul hero di Beranda pelanggan baru |
| `display` | 32 / 40 | 700 | Judul halaman marketing dan empty state besar |
| `page` | 24 / 32 | 700, -0.01em | **Judul halaman panel (≥ md)**, mis. "Hosting Toko Batik"; mobile memakai `display-mobile` |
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
| `overline` | 12 / 16 | 700, +0.06em, kapital | Label grup sidebar |

- Karla dibundel bersama app lewat paket `@fontsource-variable/karla` (tidak memuat dari Google Fonts), selalu dengan fallback `font-sans`.
- Angka yang berbaris (tabel, tagihan, pemakaian) pakai `tabular-nums`.
- Nilai teknis yang disalin atau diketik persis (IP, nameserver, record DNS, token, docker image, environment variables) pakai `mono` atau `mono-sm`. Sejak revisi Desember 2026 keduanya juga memakai Karla (bukan monospace) supaya seluruh panel konsisten; bedakan nilai teknis dengan `tabular-nums` dan bobot tebal. Nilai yang bisa disalin selalu punya tombol salin.
- Jangan membuat ukuran di luar skala ini. Butuh penekanan? Naikkan bobot atau ubah warna, bukan ukuran.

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
- Radius lembut dan konsentris: `radius-xs` 6 (checkbox, tombol sm), `radius-sm` 10 (tombol, input, banner, item nav, sumur ilustrasi), `radius-md` 12 (dropdown, toast, tile ikon, panel konten), `radius-lg` 18 (panel chat, sumur ilustrasi besar), `radius-xl` 22 (kartu, tabel, modal, sheet), `radius-pill` (badge, chip, segmented tema, avatar, tombol chat). Elemen di dalam elemen lain memakai radius luar dikurangi jaraknya, supaya sudutnya sejajar.
- Kartu diam: border `line`, tanpa bayangan. `shadow-raised` untuk kartu yang bisa diklik saat hover; `shadow-overlay` untuk dropdown, popover, command menu ⌘K, toast; `shadow-modal` untuk modal dan sheet.
- Fokus keyboard: outline 2px `brand-600` (dark: `brand-500`) dengan jarak 2px (`focus-ring`). Jangan menghapus outline tanpa pengganti.

## Komponen

Semua komponen di bawah sudah terimplementasi di app (`app/src/components/ui/`) dan punya kartu preview di `components/<Nama>/preview.html`. Kartu preview **dibuat otomatis dari komponen React aslinya** dengan `npm --prefix app run ds:previews`, memakai CSS app yang sama (`components/bundle.css`, otomatis dimuat di halaman design system). Komponen yang sama juga dibundel ke `components/bundle.js` (namespace `JagoanUI`, React 18 dari halaman) dengan props di `components/index.d.ts`, sehingga di halaman design system preview-nya hidup: bisa diklik dan ikut tema Terang/Gelap. Bila skrip tidak jalan, HTML statisnya tetap tampil, jadi tampilannya selalu sama dengan produk. Panduan tiap komponen (`components/<Nama>/README.md`) juga ditulis ulang dari bagian ini. Setelah mengubah komponen atau teks di bagian ini, jalankan perintah itu lagi.

Ukuran tinggi mengikuti hPanel (tombol 32/40/48px, input 40px).

### Button

Hierarki: **primary** satu per halaman (pengecualian: aksi yang sama berulang di tiap grup, mis. "Buat Website" per hosting, ditandai `data-repeat`); **secondary** untuk aksi lain dan aksi per baris; **ghost** untuk Batal, Tutup, aksi tersier; **danger** untuk Hapus dan Perpanjang yang mendesak; `onDark` hanya di atas `card-dark`.

| Varian | Tampilan | Dipakai untuk |
|---|---|---|
| Primary | Fill `brand-500`, teks `on-brand`, `shadow-raised`, hover `brand-600`. Tambah `btn-shine` untuk kilau saat hover di CTA utama | Bayar Sekarang, Buat Website, Simpan |
| Secondary | Latar `surface`, border `line-2`, `shadow-item`, hover `surface-subtle` + border `line-strong` | Kelola, Detail, Lihat Semua |
| Secondary aksen | Secondary dengan teks dan ikon `brand-600` | Beli Hosting Baru |
| Ghost | Tanpa latar dan border, teks `ink-secondary`, hover `hover` | Batal, Tutup |
| Danger | Fill `critical`, teks `on-critical` | Hapus Situs, Perpanjang (alert terminated) |
| onDark | Fill `on-card-dark`, teks `card-dark` | Tombol di kartu aksen gelap |

- Ukuran: **sm** 32 (padding x 12, `radius-xs`, **teks 12px** `caption-strong`), **md** 40 (padding x 16, `radius-sm`, `button`), **lg** 48 (padding x 20, `button-lg`).
- Label otomatis **Kapital Di Awal Kata**. Ikon di kiri atau kanan label, jarak 8px.
- Nonaktif: opasitas 50%, kursor not-allowed.
- Di mobile, tombol aksi utama form dan banner penuh lebar.

### IconButton

Tombol ikon tanpa tulisan, hanya untuk aksi yang sudah dikenal (Tutup, Salin, Ubah, menu titik tiga). Label wajib dan otomatis jadi tooltip. Varian ghost (default), secondary, primary (hanya tombol kirim chat); ukuran md 36 dan sm 32.

### Badge

Pill setinggi 20px, `caption-strong`. Tone: `ok` (Aktif), `warn` (Jatuh tempo), `crit` (Akan terminated, Suspend), `info` (Sedang deploy), `brand` (Baru, Populer), `neutral` (Berhenti, hitungan). Titik di depan untuk status layanan. Status selalu berupa kata, tidak pernah hanya warna.

### Banner

- Penuh lebar, `radius-sm`, padding 12×16, border `*-border`, latar **gradasi lembut** `grad-brand`, `grad-warn`, `grad-crit`, `grad-info`, `grad-ok`.
- Isi: ikon status 20px, judul tebal + deskripsi `ink-secondary`, aksi di kanan (sm). Tone `warn` dan `crit` memakai `role="alert"`.
- **Alert ringkas** (mis. hosting akan terminated): satu kalimat tanpa judul, ikon di lingkaran `critical` dengan cincin `critical/15`, satu tombol Danger "Perpanjang".
- Banner terkait uang atau layanan berhenti tidak bisa ditutup. Maksimal dua banner bertumpuk.

### Card

- Latar `surface`, border `line`, sudut **`radius-xl` 22**, tanpa bayangan saat diam. Kartu yang bisa diklik: hover border `brand-500` + terangkat 1px + `shadow-raised`.
- `CardHeader`: judul `title` + deskripsi opsional `caption` `ink-muted` + aksi di kanan. Penjelasan istilah boleh lewat ikon (i) di samping judul alih-alih deskripsi.
- Isi berupa **baris label–nilai** (`row-line`): label `ink-muted` di kiri, nilai tebal `tabular-nums` di kanan, garis pemisah tidak menyentuh tepi kartu, tombol Salin atau Ubah (ikon) di ujung baris.
- `DarkCard`: latar `grad-dark`, teks `on-card-dark`, satu per halaman.

### Input dan Field

- `Field` membungkus label (`label`, 600), kontrol, dan hint (`caption` `ink-muted`) atau error (`caption-strong` `critical` dengan ikon segitiga). Tanda "(opsional)" di samping label.
- `TextInput`, `TextArea`, `Select`: tinggi 40 (mobile 48, teks 16px), `radius-sm`, border `line-strong`, fokus border `brand-500` + ring `brand-50`. Error: border `critical`.
- **Pencarian di toolbar**: bentuk pill, ikon kaca pembesar di kiri, border tipis `line-2` (hover `line-strong`), tanpa pembungkus putih.

### Selection

- `Switch` 36×20: aktif `brand-500`, mati `line-2`.
- `RadioOption`: kartu pilihan, terpilih = border dan ring `brand-500`, latar `brand-50`; boleh membawa badge di kanan.

### Tabs

- `UnderlineTabs` untuk pindah isi halaman: garis bawah `brand-500` pada tab aktif, angka hitungan `ink-muted`.
- `SegmentedTabs` untuk filter daftar: wadah `hover`, tab aktif `surface` + `shadow-item`.

### Dropdown

Menu titik tiga dan menu akun. Panel `radius-md`, border `line`, `shadow-overlay`, item 36px dengan ikon 16px; item berbahaya berwarna `critical`. Panel **dirender di ujung dokumen (portal, z-50)** sehingga selalu di depan kartu dan sidebar, dan membalik ke atas atau kiri bila tidak muat.

### DataList (tabel)

Tabel berbasis grid: header `caption-strong` `ink-muted` Kapital Di Awal Kata, baris `row-line`, kolom aksi selebar tetap supaya semua baris sejajar. Header bisa diurutkan (ikon panah, `aria-sort`). Di HP tiap baris menjadi kartu dengan label di samping nilai. Hover baris memakai `hover` (sedikit lebih gelap dari latar).

### Pagination

Ukuran halaman (Select pill) dan rentang "1 ke 10 dari 42" di kiri, navigasi IconButton sm di kanan. Disembunyikan bila data muat dalam satu halaman.

### Progress dan donut pemakaian

- `ProgressBar` 6px pill, tone brand, ok, warn, crit, animasi tumbuh saat muncul.
- **Donut pemakaian resource** (Ringkasan hosting): piringan bergaris tepi dengan bayangan lembut, pita oranye (terpakai) bertepi `brand-600`, pita abu (sisa), lingkaran tengah terangkat berisi persentase. Hover bagian mana pun membesarkannya 7% dan mengganti angka tengah (terpakai/tersisa); angka di samping ikut berwarna oranye. Label resource di atas chart, satuan selalu ditulis ("0,3 Core").

### Tooltip

Latar `ink`, teks `surface` `caption`, `radius-sm`, muncul saat hover atau fokus. `InfoTip` (ikon i 14px) untuk menjelaskan istilah teknis dengan bahasa sederhana; tooltip kecil di atas tombol ikon (mis. "Buka WP Admin", "Pratinjau website").

### Toast

Pill gelap `ink` `radius-md` di bawah tengah layar, ikon centang `online` untuk sukses. Hilang otomatis setelah 3,5 detik.

### Skeleton

Blok `hover` beranimasi untuk data yang dimuat lebih dari 300ms, mengikuti bentuk isi aslinya (thumbnail, dua baris teks, tombol).

### Dialog

Modal `radius-xl`, `shadow-modal`, lebar maks 448px, latar belakang `ink/45`. Judul `heading`, deskripsi `ink-muted`, tombol Tutup ikon; footer Ghost (Batal) + Primary/Danger. Fokus terkunci di dalam dialog, Esc menutup. Di HP menjadi bottom sheet.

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
- Tema: `data-theme="light"` atau `data-theme="dark"` di `<html>` untuk pilihan pengguna; tanpa atribut = Auto (ikut sistem). Warna semantik berganti otomatis, jadi jangan menulis `dark:bg-...` untuk warna yang sudah punya token. Ubah token di `tokens.json` (utilitas tambahan di `utilities.css`), lalu jalankan `npm --prefix app run tokens`: script membuat ulang `tailwind.css` lewat `design-system/build-tailwind.py` dan menyalinnya ke `app/src/styles/theme.css`, jadi design system dan app selalu identik.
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
