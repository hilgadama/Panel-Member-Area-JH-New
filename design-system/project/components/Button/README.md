# Button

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
