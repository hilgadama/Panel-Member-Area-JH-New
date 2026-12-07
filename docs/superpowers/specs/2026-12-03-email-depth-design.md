# Email: kedalaman fitur (tahap 3, menu ketiga)

Status: disetujui pemilik dan sudah dibangun (245 tes hijau). Melanjutkan [panel-redesign](2026-12-03-panel-redesign-design.md), pola [hosting](2026-12-03-hosting-depth-design.md) dan [domain](2026-12-03-domain-depth-design.md).

## Tujuan
Pelanggan yang memakai email dengan nama domain sendiri bisa mengurusnya dari panel: membeli paket email, membuat akun, memasang DNS email dengan benar, mengecek hasilnya, membuka webmail, dan memperpanjang. Semua data contoh di memori; pembayaran tetap lewat `/pesan` yang ditahan.

## Bukan tujuan
Server email sungguhan, klien webmail sendiri, migrasi kotak masuk (IMAP sync), filter spam yang bisa dilatih.

## Yang sudah ada
Email saya (daftar akun dan buat akun), Beli email (tiga kartu harga), Early renewal email (kartu "Hubungi support"). Halaman Email di dalam hosting (akun email milik hosting) tidak diubah.

## Yang ditambah

| Bagian | Isi |
|---|---|
| Email saya | Berubah menjadi daftar **layanan email**, satu baris per domain: paket, jumlah akun terpakai dari batas paket, masa aktif, status DNS (Lengkap, Belum lengkap). "Kelola" membuka detail. Tanpa layanan: tampil kartu harga seperti Beli email (keadaan kosong). |
| Detail layanan | `/email/:id` dengan tab Akun email, DNS email, Pengaturan. Judul memakai nama domain. |
| Akun email | Daftar akun dengan pemakaian dan kuota. "Buat akun" memeriksa batas paket (tombol nonaktif dan penjelasan bila penuh), memvalidasi nama (huruf kecil, angka, titik, minus), dan kata sandi (minimal 10 karakter, ada pengukur kekuatan). Per akun: "Buka webmail" (tautan luar ke webmail), "Ganti kata sandi", Hapus (ikon sampah, konfirmasi). |
| DNS email | Daftar rekaman yang dibutuhkan: MX, SPF (TXT), DKIM (TXT), DMARC (TXT), masing-masing berstatus Terpasang atau Belum, dengan nilai yang bisa disalin. Tombol "Cek resolve" (manual): cek pertama menemukan MX dan SPF, DKIM masih belum; cek kedua semuanya terpasang. Bila domain memakai nameserver Jagoan, tombol "Pasang otomatis" menambah rekaman ke DNS domain tersebut (memakai data DNS dari menu Domain). |
| Pengaturan | Alias dan penerusan: tambah alias (info@ meneruskan ke akun lain), hapus. Batas ukuran lampiran ditampilkan saja. |
| Beli email | Alur ringan satu halaman: pilih paket, pilih domain (dari domain yang dimiliki atau ketik domain lain), pilih durasi 1, 2, atau 3 tahun, ringkasan harga, lalu "Lanjut ke pemesanan" (`/pesan`). |
| Perpanjang | Dari detail: dialog durasi (1 sampai 3 tahun), konfirmasi membuat tagihan di Akun > Tagihan. |
| Early renewal | Seperti Domain: daftar layanan email dengan sisa masa aktif, "Ajukan lewat support" mengisi pesan chat. Kartu "Hubungi support" lama diganti. |

Gaya: kartu putih, satu primary per halaman, tombol baris secondary, ikon sampah berlabel.

## Pendekatan yang dipertimbangkan
1. **Layanan email per domain dengan halaman detail bertab (dipilih):** cocok dengan cara pelanggan membeli (paket per domain) dan sama dengan pola Hosting dan Domain.
2. Daftar semua akun datar tanpa layanan: sederhana, tetapi batas paket dan DNS per domain jadi tidak punya tempat.
3. DNS email dipindah ke halaman Domain saja: tidak ada dua tempat, tetapi pelanggan yang baru beli email mencari status "sudah bisa dipakai atau belum" di Email.

## Keputusan saya (bisa diubah)
- Paket tetap seperti kartu sekarang: Starter 5 akun, Bisnis 25 akun, Pro 100 akun.
- Contoh data: satu layanan Email Bisnis untuk tokobatiksekar.com (5 akun terpakai, dari data akun yang sudah ada) dan satu Starter untuk batiksekar.id dengan DNS belum lengkap.
- Hasil Cek resolve disimulasikan (cek kedua menjadi lengkap), tanpa pengecekan DNS sungguhan.
- Alamat webmail contoh: `https://webmail.jagoanhosting.com`.

## Diserahkan ke pembangun
Teks kosong, urutan kolom, nama berkas, pembagian komponen, kunci rekaman DKIM contoh.

## Pengujian
Tes baru: daftar layanan dan keadaan kosong dengan kartu harga, batas akun paket, validasi nama dan kata sandi, hapus dan ganti kata sandi, Cek resolve dua tahap, Pasang otomatis menambah rekaman di DNS domain, alias, alur Beli email (pilih paket, domain, durasi, total), perpanjang membuat tagihan, early renewal mengisi chat. Ditambah rute baru (`/email/:id`, `/email/:id/dns`, `/email/:id/pengaturan`) di audit tombol dan tes rute.
