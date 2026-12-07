# Revisi Panel: Tampilan Modern, Sidebar Bersubmenu, dan Menu Baru: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menerapkan gaya modern, sidebar bersubmenu, hierarki tombol, dan susunan menu baru (tahap 1 dan 2) pada panel `app/` yang sudah ada.

**Architecture:** Menu didefinisikan sekali sebagai pohon di `nav.ts`, dipakai sidebar, flyout rail, bottom nav, pencarian ⌘K, dan crumbs. Gaya baru datang dari token baru di `tokens.json` (sidebar, tint pastel, kartu gelap) yang dikompilasi ke tema Tailwind. Hierarki tombol dijaga oleh varian `Button`/`IconButton` dan tes yang menghitung tombol primary per rute.

**Tech Stack:** React, TypeScript (strict), React Router, Tailwind v4, lucide-react, Vitest + Testing Library (sudah terpasang di `app/`).

**Spec:** `docs/superpowers/specs/2026-12-03-panel-redesign-design.md`. Kode dasar: `app/src/`; token: `design-system/project/tokens.json`; tema dibuat dengan `npm run tokens` (dari `app/`).

## Global Constraints

- Jangan `git commit` atau `git push` kecuali pemilik meminta; saat diminta push, tujuannya `https://github.com/hilgadama/Panel-Member-Area-JH-New.git`. Langkah "Checkpoint" hanya memeriksa `git status`.
- Tailwind v4, palet bawaan dimatikan; tanpa warna atau ukuran mentah di komponen (dijaga `src/guards.test.ts`).
- Karla saja; ukuran teks 32/20/16/14/12; default 14px. Judul halaman `display` 32/40 di layar ≥ 768px, 20/28 di HP.
- Semua teks Bahasa Indonesia dengan "kamu"; kata "Anda" dilarang (guard).
- Tema default Terang; Gelap dan Auto tetap tersedia.
- Sidebar 240px; rail 56px; menu kedua 232px. Hanya satu grup sidebar terbuka pada satu waktu.
- Panel isi: jarak 12px dari tepi (`m-3`), sudut 22px (`rounded-xl`); kartu 22px (`rounded-xl`).
- Hover sidebar oranye 16%, item induk aktif oranye 24%, anak aktif putih 10% (token `sidebar-hover`, `sidebar-active`, `sidebar-child`). Teks item aktif putih tulang, bukan oranye.
- Hierarki tombol: primary maksimal satu per area (halaman atau dialog) dan tidak di baris berulang; secondary untuk aksi baris; ghost untuk pelengkap; danger hanya di konfirmasi hapus; icon wajib `label`.
- Halaman Login, Daftar, dan form order tetap ditahan; tautan ke `/pesan` menampilkan "Halaman ini belum dibuat".
- Tidak boleh ada scroll horizontal di lebar 375px.

## Review Focus

1. Membuka rute anak langsung (`/domain/transfer`) membuka grupnya otomatis dan menandai anaknya `aria-current`: Task 4.
2. Rail ringkas: ikon grup bisa dibuka dengan keyboard (Enter), ditutup dengan Esc, dan fokus kembali ke ikon: Task 5.
3. URL lama (`/tagihan?bayar=semua`, `/profil?tab=keamanan`) tetap berfungsi lewat pengalihan: Task 6.
4. `/hosting/migrasi` tidak dibaca sebagai ID hosting: Task 8.
5. Kontras teks di semua keadaan sidebar (biasa, hover, aktif, anak aktif) minimal 4,5:1 di tema Terang dan Gelap: Task 1.

---

## File Structure

```
design-system/project/tokens.json (modify)   app/src/styles/theme.css (generated)
app/src/
  styles/contrast.test.ts                     (new)
  components/ui/   Button.tsx (modify), IconButton.tsx, Card.tsx (tint, DarkCard)
  components/layout/
    nav.ts (rewrite: tree)  Sidebar.tsx (rewrite)  SidebarGroup.tsx  SidebarFlyout.tsx
    AppShell.tsx  Topbar.tsx (Akun menu)  BottomNav.tsx  HostingNav.tsx (colors)  CommandPalette.tsx  crumbs.ts
  lib/account.ts (+test)
  pages/  Ringkasan.tsx (rewrite)  account.tsx  hostingTools.tsx  domainTools.tsx  vpsPages.tsx  emailPages.tsx  AddonPage.tsx
  routes.tsx (modify)  routes.test.tsx (new)  buttons.test.tsx (new)
```

---

### Task 1: Token sidebar, tint pastel, dan kartu gelap

**Files:**
- Modify: `design-system/project/tokens.json`
- Create: `app/src/styles/contrast.test.ts`
- Regenerate: `app/src/styles/theme.css` (`npm run tokens`)

**Interfaces:**
- Produces kelas Tailwind: `bg-sidebar`, `bg-sidebar-sub`, `text-sidebar-ink`, `text-sidebar-muted`, `bg-sidebar-hover`, `bg-sidebar-active`, `bg-sidebar-child`, `bg-tint-peach|cream|mint|sky`, `bg-card-dark`, `text-on-card-dark`.

- [ ] **Step 1: Tulis `contrast.test.ts`** yang membaca `tokens.json` (`new URL('../../../design-system/project/tokens.json', import.meta.url)`), memadukan token beralfa di atas `sidebar`, dan menegaskan untuk tema `light` dan `dark`: `sidebar-ink` di `sidebar`, di `sidebar-hover`, di `sidebar-active`, di `sidebar-child` masing-masing ≥ 4.5; `sidebar-muted` di `sidebar` ≥ 4.5; luminans `sidebar` < luminans `sidebar-sub`; `on-card-dark` di `card-dark` ≥ 7; `ink` di tiap `tint-*` ≥ 4.5.
- [ ] **Step 2: Jalankan** `cd app && npx vitest run src/styles` → FAIL (token belum ada).
- [ ] **Step 3: Tambah token** ke `tokens.json` (terang / gelap): `sidebar #3A332E / #0A0908`, `sidebar-sub #FAF8F6 / #171615`, `sidebar-ink #F2EEEA / #EDEAE6`, `sidebar-muted #BDB3AA / #A39C96`, `sidebar-hover #EC652A29 / #F07A4529`, `sidebar-active #EC652A3D / #F07A453D`, `sidebar-child #FFFFFF1A / #FFFFFF14`, `tint-peach #FDF0E8 / #2A1A12`, `tint-cream #FBF3DC / #2E2712`, `tint-mint #E6F3EA / #15291D`, `tint-sky #E8EFFB / #1A2235`, `card-dark #2B2622 / #211E1C`, `on-card-dark #F2EEEA / #EDEAE6`, masing-masing dengan catatan `usage`. Jalankan `npm run tokens`.
- [ ] **Step 4: Jalankan** `npx vitest run` → semua PASS; `grep -c "color-sidebar" src/styles/theme.css` → ≥ 1.
- [ ] **Step 5: Checkpoint:** `git status --short`.

---

### Task 2: Varian tombol dan IconButton

**Files:**
- Modify: `app/src/components/ui/Button.tsx`, `Dialog.tsx`, `layout/ChatWidget.tsx`
- Create: `app/src/components/ui/IconButton.tsx`, `button.test.tsx`

**Interfaces:**
- Produces: `Button` dan `LinkButton` mendapat atribut `data-variant={variant ?? 'secondary'}` dan prop `onDark?: boolean` (memberi `data-on-dark="true"`); `IconButton({ label: string; icon: LucideIcon; variant?: 'ghost' | 'secondary' | 'primary'; size?: 'sm' | 'md' } & ButtonHTMLAttributes<HTMLButtonElement>): JSX.Element` merender `<button aria-label={label} title={label} data-variant="icon">`. `variant="primary"` hanya untuk tombol kirim di chat.

- [ ] **Step 1: Tes `button.test.tsx`:** `Button` tanpa variant → `data-variant="secondary"`; `variant="primary"` → `"primary"`; `IconButton label="Tutup"` → `getByRole('button', {name: 'Tutup'})` ber-`title="Tutup"` dan `data-variant="icon"`; `onDark` → `data-on-dark="true"`; baris `// @ts-expect-error label wajib` di atas `<IconButton icon={X} />`.
- [ ] **Step 2: Jalankan** `npx vitest run src/components/ui/button.test.tsx` → FAIL.
- [ ] **Step 3: Implementasikan** perubahan `Button`, `LinkButton`, dan `IconButton` di berkas masing-masing; ganti tombol ikon manual di `Dialog` (tutup) dan `ChatWidget` (tutup, kirim) memakai `IconButton`. Varian `onDark`: secondary berlatar `bg-on-card-dark text-card-dark`.
- [ ] **Step 4: Jalankan** `npx vitest run` dan `npx tsc --noEmit` → PASS dan tanpa galat.
- [ ] **Step 5: Checkpoint.**

---

### Task 3: Pohon menu

**Files:**
- Rewrite: `app/src/components/layout/nav.ts`
- Modify: `app/src/components/layout/CommandPalette.tsx`, `crumbs.ts`
- Test: `app/src/components/layout/nav.test.ts`

**Interfaces:**
- Produces:
  - `type NavChild = { id: string; label: string; to?: string; action?: 'chat' }`
  - `type NavNode = { id: string; label: string; icon: LucideIcon; to?: string; end?: boolean; children?: NavChild[]; badge?: 'Baru'; count?: CountKey }`
  - `type NavGroup = { label?: string; items: NavNode[] }`; `navGroups: NavGroup[]`
  - `activeGroupId(pathname: string): string | undefined`; `isChildActive(child: NavChild, pathname: string): boolean`
  - `allNavTargets: { id: string; label: string; to: string; hint: string }[]` (untuk ⌘K, hanya yang punya `to`)
- Pohon (id: label → anak): `beranda` Beranda `/` (end); `hosting` Hosting → `Hosting saya /hosting`, `Migrasi /hosting/migrasi`, `Perpanjang /hosting/perpanjang`; `domain` Domain → `Domain saya /domain`, `Daftar domain /domain/daftar`, `Transfer /domain/transfer`, `Domain eksternal /domain/eksternal`, `Early renewal /domain/early-renewal`; `vps` VPS → `Server saya /vps`, `Produk VPS /vps/produk`; `email` Email → `Email saya /email`, `Beli email /email/beli`, `Early renewal /email/early-renewal`; `addon` Addon `/addon`. Grup berlabel "Lainnya": `support` Support → `Live support` (action `chat`), `Tiket /tiket`; `integrasi` Integrasi `/integrasi`. Badge "Segera" pada VPS dihapus.

- [ ] **Step 1: Tes `nav.test.ts`:** `activeGroupId('/domain/transfer') === 'domain'`; `'/hosting/h1/database'` dan `'/hosting/migrasi'` → `'hosting'`; `'/tiket'` → `'support'`; `'/'`, `'/akun/tagihan'` → `undefined`; `isChildActive` untuk "Hosting saya" benar di `/hosting` dan `/hosting/h1/aplikasi` tetapi salah di `/hosting/migrasi`; semua `id` unik dan semua `to` unik.
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** pohon dan fungsi di `nav.ts`; pertahankan `useNavCounts`. Ubah `CommandPalette` memakai `allNavTargets`; tambah judul crumbs untuk rute baru (`Migrasi`, `Perpanjang`, `Daftar domain`, `Transfer`, `Domain eksternal`, `Early renewal`, `Produk VPS`, `Beli email`, `Addon`, `Informasi akun`, `Notifikasi`, `Afiliasi`).
- [ ] **Step 4: Jalankan** hanya `npx vitest run src/components/layout/nav.test.ts` → PASS. Sidebar dan bottom nav lama masih memakai bentuk menu lama, jadi `tsc` dan tes layout lainnya sengaja baru dihijaukan lagi di Task 4 dan 5; jangan menjalankan seluruh suite sebagai syarat Task 3.
- [ ] **Step 5: Checkpoint.**

---

### Task 4: Sidebar bersubmenu dan rangka baru

**Files:**
- Rewrite: `app/src/components/layout/Sidebar.tsx`; Create: `SidebarGroup.tsx`
- Modify: `AppShell.tsx`, `HostingNav.tsx` (warna), `ThemeSwitch.tsx` (prop `onDark`)
- Test: `app/src/components/layout/sidebar.test.tsx`

**Interfaces:**
- Consumes: `navGroups`, `activeGroupId`, `isChildActive`, `useChat()` dari `ChatWidget`.
- Produces: `SidebarGroup({ node: NavNode; open: boolean; onToggle: () => void; pathname: string }): JSX.Element`; `Sidebar` menjaga state `openId: string | undefined`, diinisialisasi dan diperbarui dari `activeGroupId(pathname)`.

- [ ] **Step 1: Tes `sidebar.test.tsx`** (render `AppShell` pada rute tertentu): induk berpanah adalah `button` ber-`aria-expanded`; anak tidak ada di DOM saat tertutup; di `/domain/transfer` grup Domain terbuka dan anak "Transfer" ber-`aria-current="page"` (Review Focus 1); membuka Hosting menutup Domain; Enter pada induk membuka; ArrowDown memindah fokus ke item terlihat berikutnya; Beranda, Addon, Integrasi adalah tautan; anak "Live support" adalah tombol yang membuka dialog "Chat dengan CS"; tidak ada tautan "Pesan layanan".
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** `Sidebar` dan `SidebarGroup`: latar `bg-sidebar`, teks `text-sidebar-ink`, label grup `text-sidebar-muted`; hover `bg-sidebar-hover`; induk aktif `bg-sidebar-active` dengan ikon oranye (`text-brand-500`) dan teks putih tulang; anak berindentasi dengan garis vertikal `border-l` di kiri, anak aktif `bg-sidebar-child rounded-pill`; animasi buka-tutup 150–200ms dengan `motion-reduce:transition-none`. `AppShell`: kolom menu kedua berlatar `bg-sidebar-sub`, panel isi `md:m-3 md:rounded-xl`. Sesuaikan `ThemeSwitch onDark` dan badge "Baru" untuk latar gelap. Perbarui tes lama yang bergantung pada menu lama: di `layout.test.tsx` hapus tes tautan menu dan jumlah Tagihan (digantikan `sidebar.test.tsx` dan Task 6); di `pages/pages.test.tsx` ubah tes navigasi supaya membuka grup Domain lalu mengeklik "Domain saya".
- [ ] **Step 4: Jalankan** seluruh `npx vitest run` dan `npx tsc --noEmit` → PASS (BottomNav sementara disesuaikan agar `tsc` bersih; versi akhirnya di Task 5). Lihat `/domain/transfer` dan `/hosting/h1/aplikasi` di browser pada 1440px.
- [ ] **Step 5: Checkpoint.**

---

### Task 5: Flyout rail dan menu HP

**Files:**
- Create: `app/src/components/layout/SidebarFlyout.tsx`
- Modify: `Sidebar.tsx`, `BottomNav.tsx`
- Test: `app/src/components/layout/rail.test.tsx`

**Interfaces:**
- Consumes: `NavNode`, `isChildActive`.
- Produces: `SidebarFlyout({ node: NavNode; pathname: string }): JSX.Element` (tombol ikon dengan `aria-haspopup="menu"`, `aria-expanded`; panel `role="menu"` berisi anak sebagai `menuitem`).

- [ ] **Step 1: Tes `rail.test.tsx`:** dalam mode rail (render dengan `subnav`), ikon Domain adalah tombol `aria-haspopup="menu"`; Enter membuka `role="menu"` berisi lima anak; Esc menutup dan fokus kembali ke tombol (Review Focus 2); memilih anak menavigasi dan menutup menu; node tanpa anak tetap tautan ber-`title`. Menu HP: klik "Menu" di bottom nav membuka dialog berisi grup beserta anaknya; memilih anak menavigasi dan menutup dialog; tautan "Tagihan" di bottom nav menuju `/akun/tagihan`.
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** flyout (posisi di sisi kanan ikon, tutup oleh klik luar dan Esc, kembalikan fokus) dan perbarui `BottomNav` agar daftar menunya dibangun dari `navGroups` (grup dengan anak ditampilkan sebagai bagian berjudul).
- [ ] **Step 4: Jalankan** `npx vitest run` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 6: Menu Akun, rute Akun, dan pengalihan

**Files:**
- Modify: `Topbar.tsx`, `routes.tsx`, `pages/menu.tsx` (ProfilPage), `pages/Ringkasan.tsx` (tautan)
- Create: `app/src/pages/account.tsx` (NotifikasiPage, AfiliasiPage), `app/src/pages/account.test.tsx`

**Interfaces:**
- Produces: `ProfilPage({ tab }: { tab: 'profil' | 'keamanan' | 'aktivitas' })`; `NotifikasiPage()`; `AfiliasiPage()`; konstanta `KB_URL = 'https://www.jagoanhosting.com'` di `account.tsx` (tautan Knowledge base, mudah diganti).
- Rute: `/akun` (profil), `/akun/keamanan`, `/akun/aktivitas`, `/akun/tagihan` (TagihanPage), `/akun/notifikasi`, `/akun/afiliasi`; pengalihan `/tagihan` → `/akun/tagihan` dan `/profil` → `/akun` (pertahankan query; `?tab=keamanan` → `/akun/keamanan`).

- [ ] **Step 1: Tes `account.test.tsx`:** menu avatar berisi, berurutan, `Tagihan` (dengan angka 3), `Informasi akun`, `Keamanan`, `Aktivitas`, `Notifikasi`, `Knowledge base JH` (`target="_blank"` dan `rel` memuat `noopener`), `Afiliasi`, lalu `Keluar`; kepala menu menampilkan nama dan email. `/akun/keamanan` menampilkan "Password baru"; `/tagihan?bayar=semua` berakhir di `/akun/tagihan` dengan dialog "Bayar tagihan" terbuka (Review Focus 3); `/profil?tab=keamanan` berakhir di `/akun/keamanan`. Notifikasi: saklar berlabel mengubah `aria-checked` dan memunculkan toast. Afiliasi: tombol ikon "Salin tautan" memunculkan toast "Tautan disalin".
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** menu avatar baru (pertahankan "Contoh data", tema, dan Keluar), halaman baru, rute, dan `<Navigate replace>` yang menyalin `search`; ganti semua tautan lama (`/profil`, `/tagihan`) di halaman lain.
- [ ] **Step 4: Jalankan** `npx vitest run` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 7: Beranda sesuai daftar pemilik dan gaya pastel

**Files:**
- Rewrite: `app/src/pages/Ringkasan.tsx`; Modify: `components/ui/Card.tsx`, `api/types.ts`, `api/fixtures.ts`, `api/mockApi.ts`
- Create: `app/src/lib/account.ts`, `account.test.ts`; Modify: `pages/pages.test.tsx` (bagian Ringkasan)

**Interfaces:**
- Produces: `Customer` mendapat `setup: { emailVerified: boolean; billing: boolean; twoFactor: boolean }`; `accountProgress(setup): { done: number; total: 3; steps: { id: string; label: string; done: boolean; to: string }[] }` dengan langkah `Verifikasi email` → `/akun`, `Isi data penagihan` → `/akun`, `Aktifkan verifikasi 2 langkah` → `/akun/keamanan`; `Card({ tint?: 'peach' | 'cream' | 'mint' | 'sky' })`; `DarkCard`. `getCustomer()` pada skenario `baru` mengembalikan `setup {true,false,false}`, pada `aktif` `{true,true,false}`.

- [ ] **Step 1: Tes:** `accountProgress({true,false,false})` → `{done: 1, total: 3}` dengan tiga langkah; `{true,true,true}` → `done: 3`. Beranda baru: heading "Halo, Dorothy", urutan bagian "Lengkapi akunmu", kartu Hosting, Domain, Cloud VPS, lalu AI Builder. Beranda aktif: tidak ada region "Perlu kamu urus", "Tagihan", atau "Tiket bantuan"; ada "Lengkapi akunmu" saat `setup` belum lengkap dan tidak ada saat lengkap (inject `api`); banner `role="alert"` bila ada tagihan lewat jatuh tempo; region "Layanan kamu"; kartu AI Builder; baris layanan menampilkan status ("Menunggu pembayaran").
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** `accountProgress`, tipe, fixture, dan Beranda baru: kartu produk memakai tint (hosting peach, domain sky, VPS mint), AI Builder memakai `DarkCard` dengan tombol `onDark`; judul `display`; tombol menurut tabel di spec (Beranda baru: primary "Pilih paket hosting", "Cari" secondary).
- [ ] **Step 4: Jalankan** `npx vitest run` dan `npx tsc --noEmit` → PASS. Lihat dua kondisi di browser (1440px dan 375px, terang dan gelap).
- [ ] **Step 5: Checkpoint.**

---

### Task 8: Halaman kerangka Hosting dan Domain

**Files:**
- Create: `app/src/pages/hostingTools.tsx`, `domainTools.tsx`, `tools.test.tsx`
- Modify: `routes.tsx`, `components/resource/ResourcePage.tsx` (prop `defaultTab`), `pages/menu.tsx` (DomainPage menerima `title`, `defaultTab`)

**Interfaces:**
- Produces: `MigrasiPage`, `PerpanjangPage` (hosting); `DaftarDomainPage`, `TransferDomainPage`, `EarlyRenewalPage({ product: 'domain' | 'email' })`; `DomainPage({ title?: string; defaultTab?: 'dibeli' | 'luar' })`. Rute: `/hosting/migrasi`, `/hosting/perpanjang`, `/domain/daftar`, `/domain/transfer`, `/domain/eksternal` (DomainPage `title="Domain eksternal" defaultTab="luar"`), `/domain/early-renewal`, `/email/early-renewal`.

- [ ] **Step 1: Tes `tools.test.tsx`:** `/hosting/migrasi` menampilkan heading "Migrasi hosting" (bukan halaman detail hosting; Review Focus 4); "Minta migrasi" membuka dialog, mengirim tanpa "Alamat website lama" menampilkan "Isi alamat website lama dulu.", dengan isian valid memunculkan toast "Permintaan migrasi dikirim". `/hosting/perpanjang` mendaftar empat hosting; "Perpanjang" membuka dialog durasi (radio) dan konfirmasi memunculkan toast. `/domain/daftar`: mencari "tokobatiksekar" menampilkan "tokobatiksekar.com" Tersedia dengan tautan "Pesan domain" ke `/pesan`; nama berisi "google" menampilkan "Sudah dipakai". `/domain/transfer`: kirim kosong menampilkan dua pesan wajib; valid mengaktifkan tautan "Lanjut ke pemesanan" ke `/pesan`. `/domain/eksternal` langsung menampilkan tab "Domain luar" terpilih. Early renewal: tombol "Hubungi support" membuka dialog "Chat dengan CS".
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** halaman dan rute; semuanya berskeleton lewat `useAsync` (`api.getCustomer()` sebagai gerbang muat) dan memakai komponen yang ada (`Card`, `Field`, `Dialog`, `RadioOption`, `Toast`). Primary hanya satu per halaman.
- [ ] **Step 4: Jalankan** `npx vitest run` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 9: Halaman kerangka VPS, Email, Addon

**Files:**
- Create: `app/src/pages/vpsPages.tsx`, `emailPages.tsx`, `AddonPage.tsx`, `products.test.tsx`
- Modify: `routes.tsx`, `pages/menu.tsx` (`VpsPage` menjadi "Server saya")

**Interfaces:**
- Produces: `VpsPage` (Server saya: keadaan kosong berisi ajakan ke `/vps/produk`), `VpsProdukPage`, `EmailBeliPage`, `AddonPage`. Data produk konstan di berkas masing-masing: VPS `Cloud VPS KVM`, `VPS Managed`, `VPS Windows`, masing-masing dengan tiga paket harga contoh; Email tiga paket; Addon sembilan: `cPanel License`, `Imunify`, `SSL`, `Acronis`, `CloudLinux`, `JetBackup`, `BitNinja`, `Softaculous`, `LiteSpeed` dengan kategori `Lisensi | Keamanan | Backup | Performa`.
- Rute: `/vps` (Server saya), `/vps/produk`, `/email/beli`, `/addon`.

- [ ] **Step 1: Tes `products.test.tsx`:** `/vps/produk` menampilkan tiga kartu jenis produk; memilih "VPS Managed" menampilkan tiga kartu harga dengan tombol "Pilih paket" ber-`href` `/pesan`; `/vps` kosong menampilkan tautan "Lihat produk VPS" ke `/vps/produk`. `/email/beli` menampilkan tiga kartu harga. `/addon` menampilkan sembilan kartu; chip "Keamanan" menyaring dan menyisakan hanya kartu berkategori itu; tiap kartu punya tombol "Pesan" ke `/pesan`.
- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasikan** halaman dan rute; kartu produk memakai `tint-*`; tombol "Pilih paket" dan "Pesan" secondary (tidak ada primary berulang).
- [ ] **Step 4: Jalankan** `npx vitest run` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 10: Gaya modern di komponen bersama dan audit tombol

**Files:**
- Modify: `components/ui/Card.tsx`, `DataList.tsx`, `layout/Page.tsx`, `resource/ResourcePage.tsx`, halaman yang melanggar aturan tombol (`menu.tsx`, `Ringkasan.tsx`, `hosting.tsx`)
- Create: `app/src/buttons.test.tsx`

**Interfaces:**
- Consumes: `data-variant` dari Task 2.

- [ ] **Step 1: Tes `buttons.test.tsx`:** untuk daftar rute (semua rute di `routes.tsx` selain `/pesan`, `/masuk`, `/daftar`; `/` pada skenario `aktif` dan `baru`; `/hosting/h1/*`), setelah halaman termuat: jumlah elemen `[data-variant="primary"]` di luar `[role="dialog"]` ≤ 1; tidak ada `[data-variant="primary"]` di dalam `[role="row"]`; setiap `[data-variant="icon"]` punya nama aksesibel tidak kosong.
- [ ] **Step 2: Jalankan** → FAIL (pelanggar: "Cari" primary di Beranda baru, "Bayar" primary di tiap baris Tagihan, dan lainnya yang tertangkap tes).
- [ ] **Step 3: Perbaiki** semua pelanggar sesuai tabel di spec (baris: secondary; Hapus baris: `IconButton` ikon sampah dengan label "Hapus <nama>"; "Batal" di dialog: ghost). Terapkan gaya modern: `Card` `rounded-xl` dan padding 24px, `PageHeader` memakai `text-display` di ≥ md dan `text-display-mobile` di HP, `DataList` `rounded-xl`, keadaan kosong `ResourcePage` berlatar tint.
- [ ] **Step 4: Jalankan** `npx vitest run` dan `npx tsc --noEmit` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 11: Pemeriksaan rute, visual, dan dokumentasi

**Files:**
- Create: `app/src/routes.test.tsx`
- Modify: `app/README.md`, `design-system/project/README.md`

- [ ] **Step 1: Tes `routes.test.tsx`:** untuk setiap `to` di `allNavTargets` dan setiap rute menu Akun, render `AppRoutes` pada rute itu dan pastikan heading "Halaman tidak ditemukan" tidak muncul dan tidak ada galat konsol.
- [ ] **Step 2: Jalankan** `npx vitest run` → PASS penuh; `npx tsc --noEmit` bersih; `npm run build` sukses.
- [ ] **Step 3: Periksa di browser** (`npm run dev`): setiap rute baru pada 1440px dan 375px, tema Terang dan Gelap; rail dan flyout; menu Akun; dua kondisi Beranda; `document.documentElement.scrollWidth <= innerWidth` di semua rute pada 375px. Perbaiki yang meleset dan catat yang ditunda.
- [ ] **Step 4: Perbarui dokumentasi:** `app/README.md` (struktur menu baru, rute Akun, aturan tombol) dan `design-system/project/README.md` (bagian sidebar, tint, hierarki tombol, tabel kontras); jalankan `npm run tokens`.
- [ ] **Step 5: Checkpoint akhir:** `git status --short`; laporkan hasil tes, ukuran build, dan daftar perbedaan yang tersisa dari spesifikasi.
