# Revisi panel: tampilan modern, sidebar bersubmenu, hierarki tombol, dan menu baru

Tanggal: 3 Des 2026. Status: menunggu persetujuan. Membangun di atas `app/` yang sudah ada (React + TypeScript + Vite + Tailwind v4, data contoh).

## Maksud dan alasan

Pemilik meminta tiga revisi dan satu susunan menu baru:
1. Tampilan dashboard dibuat modern seperti referensi kiri (kartu pastel besar, sudut membulat, judul tebal), tetap memakai warna Jagoan Hosting.
2. Menu utama punya submenu yang terbuka ke bawah seperti referensi kanan (garis vertikal di kiri anak menu, anak aktif berupa pill terang). Hover berwarna oranye transparan.
3. Tidak semua tombol oranye: tombol dipilah menurut prioritas (primary, secondary, ghost, danger, icon tanpa tulisan).
4. Nama menu dan isi tiap menu sudah ditetapkan pemilik (lihat Susunan menu).

Sidebar tidak boleh sepekat referensi kiri. Saat meringkas menjadi rail ikon, warnanya minimal lebih gelap daripada menu kedua di sebelahnya (menu hosting).

## Pembagian pekerjaan

Ini beberapa pekerjaan terpisah. Urutan yang diusulkan:

| Tahap | Isi | Dalam dokumen ini |
|---|---|---|
| **1. Tampilan** | Gaya modern, sidebar bersubmenu, hierarki tombol, pembaruan design system | Ya, terperinci |
| **2. Menu baru** | Susunan menu dan rute baru, menu Akun, Beranda dua kondisi sesuai daftar pemilik, Addon dan Lainnya sebagai halaman kerangka | Ya, terperinci |
| **3. Kedalaman fitur** | Hosting, Domain, VPS, Email, Addon, Integrasi. Satu rancangan terpisah per menu, dibahas satu per satu | Hanya garis besar |

Halaman Login, Daftar, dan form order tetap ditahan. Halaman yang mengarah ke order (Daftar domain, Transfer, Beli email, harga VPS) menampilkan kartu produk dan tombol menuju `/pesan` yang masih "belum dibuat".

## Tujuan, bukan tujuan, kegagalan

**Tujuan (tahap 1 dan 2)**
- Seluruh halaman yang ada memakai gaya baru dan aturan tombol baru, tanpa ada yang tertinggal.
- Sidebar bersubmenu bekerja di mode lebar, mode rail, dan HP.
- Menu, rute, dan isi Beranda sesuai daftar pemilik.
- Tes tetap hijau; tes baru untuk submenu, aturan tombol, dan rute.

**Bukan tujuan**
- Fitur mendalam tiap menu (tahap 3), order, login, backend.
- Mengganti font atau skala ukuran teks (Karla, 32/20/16/14/12 tetap).

**Kegagalan walau tampak jalan**
- Ada layar dengan dua tombol oranye penuh yang bersaing.
- Hover atau item aktif tidak terbaca di tema Terang atau Gelap (kontras di bawah 4,5:1 untuk teks).
- Submenu tidak bisa dipakai dengan keyboard, atau rail tidak memberi tahu isi grupnya.
- Warna atau ukuran mentah di komponen (`guards.test.ts`).

## Gaya modern (tahap 1)

Dari referensi kiri, diterjemahkan ke palet Jagoan:
- **Rangka:** latar `canvas` hangat; panel isi putih melayang dengan jarak 12px dari tepi dan sudut 22px (`rounded-xl`); sidebar menempel di latar tanpa kartu sendiri.
- **Kartu pastel:** token baru `tint-peach` (dari `brand-50`), `tint-cream`, `tint-mint`, `tint-sky`, masing-masing punya pasangan gelap. Kartu produk di Beranda memakai satu tint tiap produk; sudut 22px; padding lebih longgar (24px).
- **Kartu aksen gelap:** satu per halaman (promo AI Builder), latar `ink` hangat dengan tombol terang, meniru kartu gelap di referensi.
- **Tipografi:** judul halaman memakai `display` 32/40 di layar ≥ 768px (20/28 di HP) menggantikan 20/28 sekarang. Angka besar (jumlah tagihan, metrik) memakai bobot 700 dan `tabular-nums`.
- **Chip:** filter dan pilihan kecil berbentuk pill dengan panah (seperti "24h" di referensi), memakai `SegmentedTabs`/`Chip`.
- **Ilustrasi:** tetap gaya garis putus dan titik oranye dari canvas.
- Bayangan hanya untuk elemen melayang; kartu diam tetap bergaris `line`.

## Sidebar (tahap 1)

**Warna (pilihan saya, mudah diubah karena berupa token):**

| Token | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| `sidebar` | `#3A332E` (cokelat arang hangat) | `#0A0908` | Sidebar utama dan rail |
| `sidebar-sub` | `#FAF8F6` | `#171615` | Menu kedua di sebelah rail (menu hosting) |
| `sidebar-ink` | `#F2EEEA` | `#EDEAE6` | Teks dan ikon |
| `sidebar-muted` | `#BDB3AA` | `#A39C96` | Label grup, ikon tidak aktif |
| `sidebar-hover` | oranye 16% di atas `sidebar` | sama | Hover semua item |
| `sidebar-active` | oranye 24% di atas `sidebar` | sama | Induk yang sedang aktif |
| `sidebar-child` | putih 10% di atas `sidebar` | sama | Anak menu yang aktif (pill terang) |

Kontras terhitung: teks `sidebar-ink` di `sidebar` 10,8:1, `sidebar-muted` 6,0:1, teks di atas hover 8,8:1. Rail jauh lebih gelap dari `sidebar-sub` di kedua tema. Item aktif memakai teks putih tulang (oranye hanya untuk ikon dan latar, karena teks oranye di latar aktif hanya 4,0:1).

**Perilaku**
- Mode lebar 240px: induk punya panah; mengklik membuka anak menu dengan garis vertikal tipis di kiri dan indentasi, seperti referensi kanan. Induk yang punya anak aktif terbuka otomatis. Hanya satu induk terbuka pada satu waktu.
- Mode rail 56px (tombol ringkas atau halaman dengan menu kedua): hanya ikon; mengklik ikon induk membuka flyout kecil berisi anak menu; tooltip dan `aria-label` tiap ikon.
- HP: sidebar tetap tersembunyi; bottom nav dan menu geser seperti sekarang, dengan grup bisa dibuka.
- Keyboard: Enter atau Space membuka grup; panah atas bawah berpindah antar item; `aria-expanded` dan `aria-current` benar.

## Hierarki tombol (tahap 1)

| Jenis | Tampilan | Aturan |
|---|---|---|
| **Primary** | Oranye penuh | Maksimal satu per area tampilan (halaman atau dialog). Aksi utama ke depan. Tidak di dalam baris berulang. |
| **Secondary** | Putih, bergaris | Aksi penting kedua dan aksi di tiap baris tabel atau kartu |
| **Ghost** | Tanpa garis dan latar | Aksi pelengkap: Lihat semua, Batal, Chat CS |
| **Danger** | Merah penuh | Hanya di dialog konfirmasi penghapusan |
| **Icon** | Kotak ikon tanpa tulisan | Aksi yang sudah dikenal: tutup, salin, menu titik tiga, notifikasi, cari, ringkas sidebar, tema, tampilkan password. Wajib `aria-label` dan tooltip. Tidak boleh jadi satu-satunya jalan ke aksi penting. |

Penerapan per layar:

| Layar | Primary | Secondary | Ghost / Icon |
|---|---|---|---|
| Beranda (belum punya) | Pilih paket hosting | Cari domain, Kabari aku, Isi data penagihan | Chat dengan CS (ghost) |
| Beranda (sudah punya) | Bayar sekarang (banner) | Lengkapi/Bayar di baris layanan, Buka tiket baru | Kelola dan Lihat semua (ghost), Lihat tagihan (ghost) |
| Halaman daftar (Database, FTP, Email, dll.) | Tombol "Buat …" di header | Aksi utama tiap baris (Jalankan, Kelola) | Hapus (ikon sampah, atau ghost di HP), kebab |
| Tagihan | Bayar semua | Bayar (per baris) | Faktur (ghost) |
| Form dan pengaturan | Simpan | | Batal (ghost) |
| Dialog | Aksi konfirmasi di kanan | Batal (ghost, kiri) | Tutup (icon) |
| Konfirmasi hapus | Hapus (danger) | Batal (secondary) | |
| Kartu promo gelap | | Tombol terang di atas latar gelap | |
| Tombol chat mengambang | Satu-satunya ikon berlatar oranye (pengecualian) | | |

Komponen `Button` mendapat varian `icon` (dengan `label` wajib) dan `onDark`; tes memeriksa bahwa `icon` tanpa label gagal diketik.

## Susunan menu (tahap 2)

Sidebar:

```
Beranda
Hosting ▾    Hosting saya · Migrasi · Perpanjang
Domain ▾     Domain saya · Daftar domain · Transfer · Domain eksternal (DNS) · Early renewal
VPS ▾        Server saya · Produk VPS
Email ▾      Email saya · Beli email · Early renewal
Addon
Lainnya
  Support ▾  Live support (membuka chat) · Tiket
  Integrasi
```

Menu Akun (avatar kanan atas): Tagihan, informasi nama dan email (di kepala menu), Informasi akun, Keamanan, Aktivitas, Notifikasi, Knowledge base JH (tautan luar), Afiliasi. Menu kedua milik tiap hosting (Ringkasan, Website & aplikasi, Database, FTP, Email, File manager, Keamanan, Pengaturan) tetap ada.

Perubahan dari panel sekarang: Tagihan dan Profil pindah ke Akun; Tiket masuk Support; AI Builder keluar dari sidebar (tetap ada kartunya di Beranda dan sebagai cara membuat website di Hosting); rute lama (`/tagihan`, `/profil`) dialihkan ke rute Akun yang baru.

**Beranda belum punya layanan:** Melengkapi akun, kartu produk Hosting, Domain, VPS, AI Builder.
**Beranda sudah punya layanan:** Melengkapi akun (bila belum lengkap), banner tagihan (bila ada), daftar layanan, AI Builder. "Melengkapi akun" yang tertulis dua kali di daftar pemilik saya anggap satu.

Tahap 2 membuat halaman kerangka (judul, deskripsi, keadaan kosong atau kartu contoh, tombol yang bisa diklik) untuk setiap menu baru, termasuk skeleton. Isi mendalam menyusul di tahap 3.

## Garis besar tahap 3 (masing-masing dirancang terpisah)

- **Hosting:** daftar hosting, Migrasi, Perpanjang, detail hosting, daftar website, pengaturan setara cPanel (database, FTP, email, file manager), membuat website (WordPress, Docker, AI Builder, PHP/HTML).
- **Domain:** Daftar, Transfer, Domain eksternal dengan kelola DNS, Early renewal (sekarang lewat support).
- **VPS:** diusulkan: daftar server dengan status; kartu jenis produk lalu daftar harga per produk; detail server (hostname, IP, uptime, OS, pemakaian); konsol dan akses SSH; kontrol daya; template server dan reinstall; snapshot atau backup; firewall; upgrade dan downgrade; domain forward; perpanjang.
- **Email:** alur beli, buat email, atur DNS, cek resolve (sekarang manual lewat tombol), Early renewal; tombol ke webmail; tanpa layanan tampil kartu harga.
- **Addon:** kartu untuk cPanel license, Imunify, SSL, Acronis, CloudLinux, JetBackup, BitNinja, Softaculous, LiteSpeed.
- **Integrasi:** panduan menghubungkan MCP, dibagi per agen (Codex, Claude Code, Cursor, dan lainnya).

## Pendekatan

Opsi warna sidebar yang dipertimbangkan: (A) sidebar terang seperti referensi kanan, (B) rangka hitam seperti referensi kiri, (C) **nada bertingkat**: sidebar cokelat arang hangat yang lebih gelap dari menu kedua tetapi jauh dari hitam. Dipilih **C** sesuai arahan pemilik (tidak sepekat referensi kiri, rail minimal lebih gelap dari menu di sebelahnya). Nilai persisnya adalah pilihan saya dan bisa diubah lewat token.

Teknis (pilihan saya): tetap di `app/`; token baru ditambah ke `tokens.json` lalu `npm run tokens`; `Button` diberi varian; `Sidebar` dipecah menjadi `SidebarGroup` dan `SidebarFlyout`; rute dan struktur menu didefinisikan sekali di `nav.ts` dan dipakai sidebar, bottom nav, pencarian ⌘K, dan crumbs.

## Keputusan saya yang perlu dicek pemilik

1. Warna sidebar `#3A332E` (terang) dan `#0A0908` (gelap), dan hover/aktif oranye 16% dan 24%.
2. Beranda sudah punya layanan mengikuti daftar pemilik persis: kartu "Perlu kamu urus", "Tagihan", dan "Tiket" yang ada sekarang dihapus (statusnya terbaca di baris layanan dan banner).
3. Hanya satu induk terbuka pada satu waktu di sidebar.
4. Judul halaman memakai ukuran 32px di desktop.
5. Early renewal Domain dan Email, serta Migrasi dan Perpanjang di Hosting, di tahap 2 hanya berupa halaman kerangka.

## Diserahkan ke pembangun

Nama berkas dan komponen, detail animasi buka-tutup submenu (150–200ms, hormati reduced-motion), urutan pengerjaan per halaman, dan isi teks keadaan kosong di halaman kerangka.

## Pemeriksaan oleh pembangun (saya baca sebagai pembangun)

- Sumber cukup? Ya: kode `app/` yang ada, `nav.ts` sebagai titik tunggal menu, `tokens.json`, dan README design system.
- Risiko: aturan "satu primary per layar" mudah dilanggar kalau komponen baru lupa memakai varian yang benar. Penangkal: tes yang menghitung tombol primary per halaman di tiap rute.
- Risiko: sidebar gelap di tema Terang bisa terasa berat di HP. Di HP sidebar tidak tampil; bottom nav tetap terang.
