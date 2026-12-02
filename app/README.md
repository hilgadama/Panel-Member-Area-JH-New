# Jagoan Panel (frontend)

Member area Jagoan Hosting: React + TypeScript + Vite + Tailwind CSS v4. Berjalan mandiri dengan data contoh, tanpa backend.

## Menjalankan

```bash
cd app
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest
npm run build    # cek tipe + build produksi
npm run tokens   # buat ulang tema Tailwind dari design-system/project/tokens.json
```

## Yang ada

Semua halaman panel member area, desktop dan HP: Ringkasan (dua kondisi), Website & Hosting (daftar dan 8 halaman detail), Domain, Cloud VPS, Email, AI Builder, Tagihan, Tiket bantuan, Integrasi, Profil & keamanan. Setiap halaman punya skeleton saat dibuka. Tombol membuka dialog, memberi toast, atau mengubah data contoh di memori.

Belum dibuat (ditahan): halaman Masuk, Daftar, dan form Pesan layanan. Rutenya (`/masuk`, `/daftar`, `/pesan`) menampilkan "Halaman ini belum dibuat".

## Melihat dua kondisi Home

Buka menu akun (avatar kanan atas) lalu pilih "Belum punya layanan" atau "Sudah punya layanan" di bagian Contoh data. Bisa juga lewat alamat: `/?skenario=baru` atau `/?skenario=aktif`.

## Struktur

```
src/
  api/          types.ts, PanelApi.ts (antarmuka data), mockApi.ts, fixtures.ts, useAsync.ts, ApiProvider.tsx
  theme/        ThemeProvider (Terang, Gelap, Auto)
  components/
    ui/         Button, Field, Select, Switch, Badge, Card, Banner, Tabs, Dialog, Toast, Skeleton, DataList, ...
    layout/     AppShell, Sidebar, Topbar, BottomNav, HostingNav, ChatWidget, CommandPalette (⌘K)
    resource/   ResourcePage: halaman daftar generik (skeleton, kosong, buat, hapus dengan konfirmasi)
    art/        Illustration
  pages/        Ringkasan, hosting, menu, BelumDibuat
  lib/          format.ts (rupiah, tanggal, sapaan)
```

## Mengganti data contoh dengan API asli

Semua halaman mengambil data lewat `PanelApi` (`src/api/PanelApi.ts`).

1. Buat implementasi `PanelApi` yang memanggil backend (satu method per fungsi: `listServices`, `listInvoices`, `payInvoices`, dst.).
2. Di `src/api/ApiProvider.tsx`, ganti `createMockApi(...)` dengan implementasi barumu, atau berikan lewat prop `api`.
3. `subscribe(fn)` dipanggil saat data bersama berubah (mis. tagihan dibayar) supaya Ringkasan dan badge di menu ikut diperbarui.

Hal yang saat ini hanya ada di sisi tampilan dan perlu disambungkan: pembayaran, pembuatan tiket (sudah lewat API contoh), dan semua aksi di halaman hosting, domain, email, serta integrasi (dialog memberi toast, belum memanggil API).

## Aturan desain

- Gaya hanya dari token (`src/styles/theme.css`, dibuat oleh `npm run tokens`). Tidak ada warna atau ukuran mentah; `src/guards.test.ts` menjaganya.
- Semua teks Bahasa Indonesia dengan "kamu" (tes menolak kata "Anda").
- Tema: default Terang. Pilihan Gelap atau Auto disimpan di `localStorage` (`jh-theme`). Tanpa atribut `data-theme` di `<html>` berarti Auto (ikut sistem).
- Setelah mengubah token, jalankan `npm run tokens`.

## Pengujian yang tidak tercakup tes otomatis

Tampilan (tata letak, warna, responsif) diperiksa manual di browser pada 1440px dan 375px, terang dan gelap. Tes otomatis memeriksa perilaku dan aksesibilitas, bukan CSS.
