# Jagoan Panel Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun frontend mandiri (data contoh) untuk semua halaman yang sudah didesain di canvas Jagoan Panel: login, registrasi, Ringkasan (2 kondisi), detail hosting, form order, dan langkah akun, di desktop dan HP.

**Architecture:** Aplikasi Vite + React + TypeScript di `app/`. Gaya dari tema Tailwind v4 yang dibuat dari `design-system/project/tokens.json`. Logika (validasi, harga, tema, data) dipisah dari tampilan sebagai fungsi murni atau modul kecil yang diuji; data lewat antarmuka `PanelApi` dengan `mockApi`.

**Tech Stack:** TypeScript (strict), React, React Router, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `@fontsource-variable/karla`, Vitest + Testing Library + jsdom.

**Spec:** `docs/superpowers/specs/2026-12-02-jagoan-panel-frontend-design.md`. Sumber visual: `design/home-canvas/*.dc.html` dan generatornya (`gen_canvas.py`, `gen_order.py`, `gen_auth.py`); token di `design-system/project/tokens.json` dan `README.md`.

## Global Constraints

- Jangan `git commit` atau `git push` sampai pemilik meminta. Langkah "Checkpoint" di tiap task hanya memeriksa `git status`.
- Tailwind CSS v4; palet warna bawaan Tailwind dimatikan; tidak ada warna atau ukuran mentah di komponen (`#EC652A`, `p-[13px]`, `text-[15px]`).
- Karla saja (400/500/600/700); ukuran teks hanya 32/20/16/14/12; default 14px.
- Oranye `#EC652A` untuk fill tombol primer (token `brand-500`); radius: kontrol 10px (`rounded-sm`), kartu 18px (`rounded-lg`), modal 22px (`rounded-xl`), pill hanya badge/chip/avatar/tombol chat.
- Semua teks UI berbahasa Indonesia dengan "kamu"; tidak boleh ada kata "Anda".
- Tema Terang/Gelap/Auto; Auto = tanpa atribut `data-theme` di `<html>`. Form order selalu terang.
- Mobile-first: tidak ada scroll horizontal di lebar 360px; area sentuh minimal 44px; input di HP berukuran teks 16px.
- Tombol ikon wajib `aria-label`; fokus keyboard terlihat; hormati `prefers-reduced-motion`.
- Login, pembayaran, SSO Google, dan chat hanya tiruan. Halaman yang belum didesain membuka halaman "belum dibuat".
- Format: tanggal `5 Des 2026`; uang `Rp 300.000`; PPN 11%.
- Harga contoh: Superstar per bulan 1 bln Rp 65.000, 12 bln Rp 55.000, 24 bln Rp 50.000, 36 bln Rp 45.000; domain gratis dari paket Rp 145.000; Email Bisnis Rp 20.000/bln.

## Review Focus

1. Email dengan spasi atau huruf besar (`" Dorothy@Mail.ID "`) harus diterima, bukan ditolak: Task 2.
2. Nomor telepon `0812-3456-7890` dan `+62 812 3456 7890` valid, `123` tidak: Task 2.
3. `localStorage` melempar error (mode privat): tema tetap bekerja tanpa crash: Task 3.
4. Membuka `/` saat belum masuk mengalihkan ke `/masuk` lalu kembali ke `/` setelah masuk: Task 8.
5. Punya layanan tetapi tanpa tagihan terbuka dan tanpa item perlu diurus: tidak ada banner tagihan, sapaan "Semua layananmu berjalan normal.": Task 9.

---

## File Structure

```
tokens.json (modify) · design-system/build-tailwind.py (modify)
app/
  package.json, vite.config.ts, tsconfig*.json, index.html
  src/main.tsx, App.tsx
  src/styles/theme.css (disalin dari design-system), index.css
  src/test/setup.ts, guards.test.ts
  src/lib/       format.ts, validators.ts, quote.ts            (+ *.test.ts)
  src/theme/     ThemeProvider.tsx
  src/api/       types.ts, PanelApi.ts, mockApi.ts, fixtures.ts, ApiProvider.tsx, session.tsx
  src/components/ui/      Button, Field, Select, Switch, Badge, Card, Banner, Tabs, RadioOption, ProgressBar, Logo
  src/components/layout/  AppShell, Sidebar, SubNav, Topbar, BottomNav, ChatWidget, ThemeSwitch, AuthLayout, OrderLayout
  src/components/art/     Illustration.tsx, Terrain.tsx
  src/pages/     Login, Register, Ringkasan(HomeBaru, HomeAktif), HostingAplikasi, OrderPaket, OrderAkun, BelumDibuat
```

---

### Task 1: Fondasi token dan kerangka proyek

**Files:**
- Modify: `design-system/project/tokens.json`, `design-system/build-tailwind.py`
- Create: `app/` (kerangka Vite), `app/src/styles/theme.css`, `app/src/styles/index.css`, `app/src/test/setup.ts`, `app/src/guards.test.ts`

**Interfaces:**
- Produces: kelas Tailwind dari token (`bg-canvas`, `bg-surface`, `bg-surface-subtle`, `text-ink`, `text-ink-secondary`, `text-ink-muted`, `border-line`, `border-line-2`, `bg-hover`, `bg-online`, `bg-brand-500`, `text-on-brand`, `text-body`, `text-button`, `rounded-sm|md|lg|xl|pill`, `shadow-raised|item|overlay|modal`); skrip `npm run tokens`, `npm test`, `npm run build`.

- [ ] **Step 1: Tambah token yang kurang ke `tokens.json`:** warna `hover` (light `#1f1d1b0d`, dark `#fff0e60f`), `line-2` (light `#DED8D2`, dark `#36322F`), `online` (light `#1F9D55`, dark `#4ADE80`), dan bayangan `shadow-item` (light `0 1px 2px #1f1d1b0f`, dark `0 1px 2px #00000066`). `ring`, `shadow-btn`, `shadow-pop` tidak ditambah: dipetakan ke aturan fokus bawaan, `shadow-raised`, dan `shadow-overlay`.
- [ ] **Step 2: Ubah `build-tailwind.py`** agar blok warna terang berlaku di `:root, [data-theme="light"]` (supaya kartu terang bisa dipasang di dalam area gelap). Jalankan `python3 design-system/build-tailwind.py`.
- [ ] **Step 3: Scaffold:** `npm create vite@latest app -- --template react-ts`, hapus berkas demo, pasang dependensi dari Tech Stack, atur `vite.config.ts` (plugin react dan tailwind; `test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.ts' }`), TypeScript `strict`. Skrip `tokens` menjalankan build-tailwind lalu menyalin hasilnya ke `app/src/styles/theme.css`. `index.css` mengimpor `theme.css` dan font Karla.
- [ ] **Step 4: Tulis `guards.test.ts`** yang membaca semua berkas di `src/` (kecuali `*.test.*`) dan gagal bila ada: kata `Anda`; `/\[#[0-9a-fA-F]{3,8}\]/`; `/\b(text|p[xytblr]?|m[xytblr]?|gap|w|h)-\[\d+(px|rem)\]/`.
- [ ] **Step 5: Verifikasi:** `cd app && npm test` → guards PASS; `npm run build` → sukses; `grep -c "jh-hover" src/styles/theme.css` → ≥ 1 dan `grep -c 'data-theme="light"' src/styles/theme.css` → ≥ 1.
- [ ] **Step 6: Checkpoint:** `git status --short` hanya menampilkan `app/`, `design-system/`, `docs/`.

---

### Task 2: Pustaka murni: format, validator, harga

**Files:**
- Create: `app/src/lib/format.ts`, `validators.ts`, `quote.ts` dan `*.test.ts` masing-masing

**Interfaces:**
- Produces:
  - `formatRupiah(n: number): string` → `formatRupiah(300000) === 'Rp 300.000'`
  - `formatTanggal(iso: string): string` → `'18 Des 2026'` (singkatan bulan Indonesia)
  - `validateLogin(v: {email:string; password:string}): {email?:string; password?:string}`
  - `type RegisterValues = {firstName; lastName; email; phone; company; street; street2; city; country; state; postcode; profesi; dob; gender; source; pw; pw2: string; tos: boolean}`
  - `validateRegister(v: RegisterValues): Partial<Record<RegisterRequired, string>>` dengan `RegisterRequired = 'firstName'|'email'|'phone'|'street'|'city'|'state'|'postcode'|'pw'|'pw2'|'tos'`
  - `validateOrderAccount(v: {name: string; email: string; phone: string; pw: string; tos: boolean}): Partial<Record<'name'|'email'|'phone'|'pw'|'tos', string>>` (aturan sama dengan registrasi; nama kosong → `'Isi nama lengkap kamu.'`)
  - `passwordStrength(pw: string): {level: 0|1|2|3; label: ''|'Lemah'|'Sedang'|'Kuat'}`
  - `normalizePhone(raw: string): string` → digit tanpa awalan 0 atau 62
  - `type DomainMode = 'new'|'own'|'transfer'|'later'`; `type Duration = 1|12|24|36`
  - `quoteOrder(i: {duration: Duration; domainMode: DomainMode; emailAddon: boolean}): Quote` dengan `Quote = {hostCost; hostStrike: number|null; domainCost; domainLabel; addonCost; subtotal; tax; total; saving}`
  - `DURATIONS: {id: Duration; label: string; pm: number; save: number}[]` (save = persen hemat dibanding 1 bulan, 0 untuk 1 bulan)

- [ ] **Step 1: Tes `quote.test.ts`:** 12 bln + domain baru → `hostCost 660000, subtotal 660000, tax 72600, total 732600, saving 265000`; 36 bln → `hostCost 1620000, hostStrike 2340000, total 1798200, saving 865000`; 1 bln → `hostStrike null, total 72150, saving 145000`; `own` 12 bln → `total 732600, saving 120000`; `transfer` 12 bln → `domainCost 145000, subtotal 805000, total 893550`; `emailAddon` 12 bln menambah `addonCost 240000`; `DURATIONS[1].save === 15`, `DURATIONS[3].save === 31`.
- [ ] **Step 2: Tes `validators.test.ts`:** login kosong → `'Isi email kamu dulu.'` dan `'Isi password kamu.'`; `'abc'` → `'Format email belum benar. Contoh: nama@email.com'`; `' Dorothy@Mail.ID '` + password valid → `{}` (Review Focus 1). `validateRegister` kosong → 10 kunci; pesan: kode pos `'4011'` → `'Kode pos terdiri dari 5 angka.'`, pw `'abc'` → `'Password minimal 8 karakter.'`, pw2 beda → `'Konfirmasi password belum sama.'`, tos salah → `'Centang persetujuan ini untuk melanjutkan.'`; telepon `0812-3456-7890` dan `+62 812 3456 7890` valid, `123` → `'Nomor telepon terlalu pendek.'` (Review Focus 2). `validateOrderAccount` kosong → 5 kunci dan `name` bernilai `'Isi nama lengkap kamu.'`; `passwordStrength('abc').label === 'Lemah'`, `'Abcdef12!xyz'` → `'Kuat'`.
- [ ] **Step 3: Jalankan** `npx vitest run src/lib` → FAIL (modul belum ada).
- [ ] **Step 4: Implementasikan** ketiga modul. `quoteOrder`: PPN 11% dibulatkan; `saving` = selisih harga 1 bulan × durasi dengan harga durasi ditambah `145000` bila `domainMode==='new'`; domain `later` dan `own` biaya 0. Port aturan pesan dari `REG_LOGIC` di `design/home-canvas/gen_auth.py`.
- [ ] **Step 5: Jalankan** `npx vitest run src/lib` → semua PASS.
- [ ] **Step 6: Checkpoint:** `git status --short`.

---

### Task 3: ThemeProvider

**Files:** Create `app/src/theme/ThemeProvider.tsx`, `ThemeProvider.test.tsx`

**Interfaces:**
- Produces: `type ThemeMode = 'light'|'dark'|'auto'`; `<ThemeProvider>{children}</ThemeProvider>`; `useTheme(): {mode: ThemeMode; setMode(m: ThemeMode): void}`. Kunci penyimpanan `jh-theme`.

- [ ] **Step 1: Tes:** `setMode('dark')` → `document.documentElement.dataset.theme === 'dark'`; `'light'` → `'light'`; `'auto'` → atribut tidak ada; nilai tersimpan dan dibaca ulang saat mount; `localStorage.getItem` yang melempar error tidak membuat render gagal dan mode default `'auto'` (Review Focus 3).
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan** provider; semua akses `localStorage` dibungkus try/catch.
- [ ] **Step 4:** Jalankan `npx vitest run src/theme` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 4: Komponen UI dasar

**Files:** Create `app/src/components/ui/{Button,Field,Select,Switch,Badge,Card,Banner,Tabs,RadioOption,ProgressBar,Logo}.tsx` dan `ui.test.tsx`

**Interfaces:**
- Produces:
  - `Button({variant: 'primary'|'secondary'|'ghost', size: 'sm'|'md'|'lg', full?, as?: 'button'|'a', ...})`
  - `Field({id, label, optional?, error?, hint?, children})` memberi `<label htmlFor>`; kolom di dalamnya menerima `aria-invalid` dari prop `invalid`
  - `PasswordInput({id, value, onChange, invalid?, autoComplete})` dengan tombol mata (`aria-label` "Tampilkan password" / "Sembunyikan password", `aria-pressed`)
  - `Select({id, value, onChange, options})`, `Switch({checked, onChange, labelledBy})` (`role="switch"`), `Badge({tone: 'ok'|'warn'|'crit'|'info'|'brand'|'neutral', dot?})`, `Card`, `Banner({tone, title, children, actions})` (`role="alert"` untuk `warn`/`crit`), `SegmentedTabs`, `UnderlineTabs({tabs, value, onChange})` (`role="tablist"`), `RadioOption({checked, onSelect, children})` (`role="radio"`), `ProgressBar({value, tone})`, `Logo({variant: 'light'|'dark'|'mark'})` memakai WebP dari `assets/` (salin ke `app/src/assets/`).

- [ ] **Step 1: Tes:** `Field` dengan `error` menampilkan teks dengan `role="alert"` dan input `aria-invalid="true"`; `Switch` klik membalik `aria-checked`; `PasswordInput` tombol mata mengubah `type` password↔text; `Badge tone="ok" dot` merender teks; `UnderlineTabs` memilih tab saat diklik dan `aria-selected` benar; `Button` `disabled` tidak memanggil handler.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan** semua komponen dengan kelas token saja. Tinggi tombol sm 32, md 40, lg 48; input mobile teks 16px; port gaya dari CSS di `design/home-canvas/gen_canvas.py` dan `gen_auth.py` (`.btn`, `.inp`, `.field`, `.badge`, `.tabs`, `.switch`).
- [ ] **Step 4:** `npx vitest run src/components/ui` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 5: Lapisan data, sesi, dan kerangka rute

**Files:** Create `app/src/api/{types,PanelApi,mockApi,fixtures,ApiProvider,session}.ts(x)`, `app/src/App.tsx`, `app/src/pages/BelumDibuat.tsx`, `app/src/api/mockApi.test.ts`

**Interfaces:**
- Produces (`types.ts`): `Customer {id; name: 'Dorothy Rodriguez'; firstName: 'Dorothy'; email}`, `Service {id; kind: 'web'|'domain'|'mail'; name; meta; status: 'aktif'|'menunggu-pembayaran'|'menunggu-data'|'berhenti'|'berakhir'; statusLabel; until: string|null; action: 'Kelola'|'Bayar'|'Lengkapi'; hostingId?}`, `Invoice {id; number; amount; dueDate; status: 'belum-dibayar'|'lunas'}`, `Ticket {id; number; subject; note; awaiting: 'pelanggan'|'cs'|'selesai'}`, `Announcement {id; badge: 'Baru'|'Info'; title; date}`, `AttentionItem {id; kind: 'berhenti'|'kuota'|'dokumen'|'jatuh-tempo'; title; detail; actionLabel; href}`, `HostingDetail {id; domain; plan; priceMonthly; dueDate; usage: {label: 'CPU'|'RAM'|'Storage'; used; total; unit}[]}`, `HostingApp {id; name; domain; tech: 'WordPress'|'Docker'|'Node.js'|'Kode sendiri'; status: 'aktif'|'berhenti'|'deploy'}`.
- `PanelApi`: `getCustomer(): Promise<Customer>`, `listServices()`, `listInvoices()`, `listTickets()`, `listAnnouncements()`, `listAttention(): Promise<AttentionItem[]>`, `getHosting(id)`, `listApps(hostingId)`; semuanya `Promise`. Fixture hosting memakai id `h1` (tokobatiksekar.com, paket Bisnis) dan layanan web-nya mengarah ke `/hosting/h1/aplikasi`.
- `createMockApi(scenario: 'baru'|'aktif'): PanelApi`; `useApi(): PanelApi` (skenario dari `?skenario=`, default `aktif`); `homeCondition(services: Service[], invoices: Invoice[]): 'baru'|'aktif'`; `sortAttention(items: AttentionItem[]): AttentionItem[]` (urutan: berhenti, tagihan, kuota, dokumen, jatuh-tempo); `useSession(): {customer: Customer|null; signIn(): void; signOut(): void}`; `<RequireAuth>` mengalihkan ke `/masuk` dengan `state.from`.
- Rute (`App.tsx`): `/masuk`, `/daftar`, `/pesan`, `/pesan/akun` publik; `/`, `/hosting/:id/aplikasi` di balik `RequireAuth`; `/tagihan`, `/domain`, `/email`, `/vps`, `/ai-builder`, `/tiket`, `/integrasi`, `/profil`, `/hosting`, `/pesan/pembayaran` → `BelumDibuat` (judul "Halaman ini belum dibuat", teks "Desainnya belum ada. Kembali ke Ringkasan.").

- [ ] **Step 1: Tes `mockApi.test.ts`:** skenario `aktif` → 8 layanan (4 web, 3 domain, 1 email), tagihan belum dibayar berjumlah `465350` (30.350 + 185.000 + 250.000, dua lewat jatuh tempo); `baru` → daftar kosong dan `homeCondition === 'baru'`; `aktif` → `'aktif'`; `sortAttention` menaruh `berhenti` sebelum `kuota` sebelum `dokumen`.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan** semuanya; isi `fixtures.ts` dari teks di `design/home-canvas/Home-Aktif.dc.html` dan `Hosting-Detail.dc.html` (tokobatiksekar.com, rumahkopisekar.id, twibbon-2026, storage 4,5/5 GB, dst.). `signIn` menyimpan `jh-session` di `localStorage` (try/catch).
- [ ] **Step 4:** `npx vitest run src/api` → PASS; `npm run build` → sukses.
- [ ] **Step 5: Checkpoint.**

---

### Task 6: Kerangka aplikasi: sidebar, menu kedua, topbar, bottom nav, chat, tema

**Files:** Create `app/src/components/layout/{AppShell,Sidebar,SubNav,Topbar,BottomNav,ChatWidget,ThemeSwitch}.tsx`, `layout.test.tsx`

**Interfaces:**
- Consumes: `useTheme`, komponen UI Task 4, `useSession`.
- Produces: `AppShell({crumbs: {label: string; href?: string}[]; subnav?: ReactNode; children})`; `ChatWidget()`; `ThemeSwitch()` (tiga tombol Terang/Gelap/Auto dengan `aria-pressed`); data `navItems` dengan label Indonesia (Ringkasan, Website & Hosting, Domain, Cloud VPS [badge Segera], Email, AI Builder [badge Baru], Tagihan, Tiket bantuan, Integrasi, Profil & keamanan).

- [ ] **Step 1: Tes:** `AppShell` tanpa `subnav` → `aside[data-collapsed="false"]`; dengan `subnav` → `data-collapsed="true"`; klik tombol "Ringkas atau buka sidebar" membalik nilainya; `ChatWidget` tombol "Chat dengan CS, sedang online" membuka `role="dialog"`, tombol "Tutup chat" menutupnya; `ThemeSwitch` klik "Gelap" memanggil `setMode('dark')`.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan.** `collapsed = override ?? Boolean(subnav)`. Sidebar berisi tombol pencarian "Cari" dengan label ⌘K (tampilan saja), tombol "Pesan layanan", dan tombol tema. Sidebar 240px / ringkas 56px dengan tooltip `title` dan `aria-label` tiap item; menu kedua 232px; konten dalam panel `bg-surface rounded-md border-line` di atas `bg-canvas`; di bawah `md` sidebar disembunyikan dan `BottomNav` 5 item (Ringkasan, Layanan, Pesan, Tagihan [badge 3], Menu) tampil. Port tata letak dan kelas dari `gen_canvas.py` (`sidebar()`, `topbar()`, `CHAT`).
- [ ] **Step 4:** `npx vitest run src/components/layout` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 7: Aset visual: ilustrasi dan latar punggung gunung

**Files:** Create `app/src/components/art/{Illustration,Terrain}.tsx`, `terrain.ts`, `art.test.tsx`

**Interfaces:**
- Produces: `Illustration({kind: 'hosting'|'domain'|'vps'|'ai'})` (SVG inline `aria-hidden`); `ridgePaths(rows?: number, step?: number): string[]` (default 24 baris, langkah 16) dan `<Terrain />`.

- [ ] **Step 1: Tes:** `ridgePaths()` mengembalikan 24 jalur; setiap koordinat y berada di 0–520; `Illustration` keempat jenis merender `<svg aria-hidden="true">`.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan.** Port `terrain()` dari `design/home-canvas/gen_auth.py` (rumus envelope dan sinus) dan ilustrasi `ILL_HOSTING/DOMAIN/VPS/AI` dari `gen_canvas.py`; warna lewat kelas token (`fill-surface`, `stroke-line-2`, `fill-brand-500`, `fill-brand-100`), jalur ke-10 beraksen `brand-500`.
- [ ] **Step 4:** `npx vitest run src/components/art` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 8: Halaman Masuk dan Daftar

**Files:** Create `app/src/components/layout/AuthLayout.tsx`, `app/src/pages/{Login,Register}.tsx`, `auth.test.tsx`

**Interfaces:**
- Consumes: `validateLogin`, `validateRegister`, `passwordStrength`, `useSession`, UI Task 4, `Terrain`.
- Produces: `AuthLayout({prompt, linkText, href, children})` (pembungkus `data-theme="dark"` dengan titik-titik latar, `Terrain`, bar atas berisi logo; kartu putih memakai `data-theme="light"`); halaman `Login` ("Masuk ke akunmu") dan `Register` ("Buat akun Jagoan Hosting").

- [ ] **Step 1: Tes (`auth.test.tsx`):** Login kirim kosong → dua pesan dari Task 2 tampil dengan `role="alert"`; email salah → pesan format; valid → memanggil `signIn` dan menampilkan "Berhasil masuk" lalu mengarah ke `/`; tombol "Masuk dengan Google" menandai sesi (tiruan). Register kirim kosong → 10 pesan error; isian lengkap valid → "Akun berhasil dibuat"; mengetik `abc` pada password menampilkan "Lemah"; "Buatkan password kuat" mengisi password dan konfirmasi dengan nilai sama dan menampilkannya; toggle "Terima email info dan promo" default `aria-checked="true"`. Rute: render `/` tanpa sesi → berakhir di `/masuk`; setelah masuk kembali ke `/` (Review Focus 4).
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan** kedua halaman. Field register sesuai `gen_auth.py` (`register_card`): Data diri, Alamat penagihan, Informasi tambahan (opsional), Keamanan akun, Info dan promo, centang syarat, link ke `/masuk`; semua kolom wajib kecuali yang bertanda "(opsional)". Mobile: satu kolom, input 48px.
- [ ] **Step 4:** `npx vitest run src/components/layout src/pages` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 9: Ringkasan (dua kondisi)

**Files:** Create `app/src/pages/{Ringkasan,HomeBaru,HomeAktif}.tsx`, `app/src/lib/greeting.ts`, `home.test.tsx`

**Interfaces:**
- Consumes: `useApi`, `homeCondition`, `AppShell`, `Illustration`, `formatRupiah`, `formatTanggal`.
- Produces: `greeting(d: Date): 'Selamat pagi'|'Selamat siang'|'Selamat sore'|'Selamat malam'` (pagi < 11, siang < 15, sore < 18); `Ringkasan` memilih `HomeBaru` atau `HomeAktif` dari `homeCondition`.

- [ ] **Step 1: Tes:** `greeting` pada 08.00 → pagi, 13.00 → siang, 16.00 → sore, 20.00 → malam. Skenario `baru` → heading "Halo, Dorothy", kartu "Onlinekan website", "Cari nama domain", "Cloud VPS" dengan tombol "Kabari aku saat tersedia", tidak ada tabel layanan. Skenario `aktif` → banner "2 tagihan sudah lewat jatuh tempo" dengan total `Rp 465.350` dan tombol "Bayar sekarang" (tanpa tombol tutup), 3 item "Perlu kamu urus" berurutan berhenti-kuota-dokumen, tab "Semua 8", "Website & Hosting 4", "Domain 3", "Email 1" memfilter baris, "Menampilkan 5 dari 8 layanan". Layanan ada tetapi tanpa tagihan terbuka dan tanpa item perhatian → tidak ada banner tagihan dan sapaan berisi "Semua layananmu berjalan normal." (Review Focus 5).
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan.** Urutan layanan: butuh aksi dulu, lalu jatuh tempo terdekat. Sapaan aktif: "Ada N hal yang perlu kamu urus. Layanan lainnya berjalan normal." dengan N = (ada tagihan lewat jatuh tempo ? 1 : 0) + jumlah item perhatian. Port markup dari `gen_canvas.py` (`main_baru`, `main_aktif`).
- [ ] **Step 4:** `npx vitest run src/pages/home.test.tsx` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 10: Detail hosting: Website & aplikasi

**Files:** Create `app/src/pages/HostingAplikasi.tsx`, `app/src/components/layout/HostingSubNav.tsx`, `hosting.test.tsx`

**Interfaces:**
- Consumes: `useApi().getHosting/listApps`, `AppShell` (prop `subnav`), `ProgressBar`, `Badge`.
- Produces: halaman di `/hosting/:id/aplikasi`; menu kedua berisi pemilih hosting, kolom "Cari menu…", dan tujuh item (Ringkasan, Website & aplikasi [aktif], Database, FTP, Email, File manager, Keamanan, Pengaturan) yang selain aktif mengarah ke `BelumDibuat`.

- [ ] **Step 1: Tes:** shell `data-collapsed="true"` di halaman ini; tiga ukuran pemakaian tampil dengan `ProgressBar`; Storage `4,5 / 5 GB` (90%) menampilkan "Hampir penuh, pertimbangkan upgrade" dan nada peringatan, CPU tidak; lima aplikasi tampil dengan lencana status; domain panjang (63 karakter) tidak melewati lebar kartu (kelas `truncate`/`min-w-0` terpasang).
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan.** ID layanan tampil sebagai teks kecil mono yang bisa disalin; judul memakai nama domain. Port dari `gen_canvas.py` (`hosting_detail`).
- [ ] **Step 4:** `npx vitest run src/pages/hosting.test.tsx` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 11: Form order dan langkah akun

**Files:** Create `app/src/components/layout/OrderLayout.tsx`, `app/src/pages/{OrderPaket,OrderAkun}.tsx`, `app/src/order/OrderContext.tsx`, `order.test.tsx`

**Interfaces:**
- Consumes: `quoteOrder`, `DURATIONS`, `formatRupiah`, `validateOrderAccount`, UI Task 4.
- Produces: `OrderContext`: `{draft: {duration: Duration; domainMode: DomainMode; domainName: string; emailAddon: boolean}; setDraft(p: Partial<Draft>): void}` dengan default `{duration: 12, domainMode: 'new', domainName: 'tokobatiksekar', emailAddon: false}`; `OrderLayout` membungkus `data-theme="light"` dengan header (logo, tombol "Tanya CS") dan tanpa indikator langkah.

- [ ] **Step 1: Tes:** default menampilkan total `Rp 732.600`; memilih radio "36 bulan" menampilkan total `Rp 1.798.200` dan "Kamu hemat Rp 865.000"; durasi tampil sebagai `role="radio"` dengan harga per bulan dan total tiap pilihan (tanpa dropdown dan tanpa "Lokasi server"); tab domain "Tanpa domain" menampilkan teks bahwa hosting bisa dipakai tanpa domain dan total tidak berubah dari "Pakai domain sendiri"; tab "Pindahkan domain" menambah `Rp 145.000` ke subtotal; saklar Email Bisnis menambah baris di ringkasan; tombol "Lanjutkan" mengarah ke `/pesan/akun`; halaman akun memakai ringkasan yang sama dengan link "Ubah" kembali; tab "Sudah punya akun" menampilkan hanya email dan password; submit kosong menampilkan pesan dari Task 2.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3: Implementasikan.** Kartu paket Superstar tanpa harga dan tanpa tombol ganti; bagian Durasi, Domain (judul "Domain", tab bergaris bawah), Tambahan; ringkasan sticky di kanan, di HP berupa bar bawah dengan tombol "Rincian". Fitur paket sesuai spec canvas (15 GB SSD, 2 Core, 1 GB RAM, domain gratis .com/.cloud, Elementor Pro/Divi, backup harian). Port dari `gen_order.py`.
- [ ] **Step 4:** `npx vitest run src/pages/order.test.tsx` → PASS.
- [ ] **Step 5: Checkpoint.**

---

### Task 12: Pemeriksaan visual, responsif, dan dokumentasi

**Files:** Create `app/README.md`; modify sesuai temuan

**Interfaces:** Consumes semua rute.

- [ ] **Step 1: Verifikasi otomatis:** `cd app && npm test` → seluruh tes PASS (termasuk `guards.test.ts`); `npm run build` → sukses tanpa galat TypeScript.
- [ ] **Step 2: Bandingkan dengan artboard** lewat `npm run dev` dan browser: untuk setiap rute (`/masuk`, `/daftar`, `/?skenario=baru`, `/?skenario=aktif`, `/hosting/h1/aplikasi`, `/pesan`, `/pesan/akun`) ambil tangkapan di 1440px dan 390px, tema Terang dan Gelap (kecuali `/pesan*`), dan bandingkan dengan artboard di canvas. Catat dan perbaiki yang meleset (spasi, radius, warna).
- [ ] **Step 3: Periksa kerusakan umum:** tidak ada scroll horizontal di 360px pada semua rute (periksa `document.documentElement.scrollWidth <= innerWidth`); tombol ikon punya label; urutan Tab logis dan fokus terlihat; domain 63 karakter dan nama panjang tidak merusak tata letak.
- [ ] **Step 4: Tulis `app/README.md`:** cara menjalankan (`npm i`, `npm run dev`, `npm test`), skenario `?skenario=`, struktur folder, dan cara mengganti `mockApi` dengan API asli (implementasikan `PanelApi`, ganti di `ApiProvider`); catat halaman yang belum dibuat.
- [ ] **Step 5: Checkpoint akhir:** `git status --short`; laporkan hasil tes, ukuran build, dan daftar perbedaan yang tersisa dari artboard.
