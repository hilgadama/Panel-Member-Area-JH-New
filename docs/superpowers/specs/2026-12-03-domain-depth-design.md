# Domain: kedalaman fitur (tahap 3, menu kedua)

Status: disetujui pemilik dan sudah dibangun (229 tes hijau). Melanjutkan [panel-redesign](2026-12-03-panel-redesign-design.md) dan pola [hosting](2026-12-03-hosting-depth-design.md).

## Tujuan
Pelanggan bisa mengurus domain dari panel: mencari dan memilih domain, memindahkan domain masuk, mengatur DNS dan nameserver, melihat status, serta memperpanjang. Semua data contoh di memori; order sungguhan tetap lewat `/pesan` yang ditahan.

## Bukan tujuan
Backend registrar, pembayaran, WHOIS asli, DNSSEC, domain transfer keluar otomatis.

## Yang sudah ada
Daftar domain (tab Dibeli / Domain luar, ManageDomain dialog, hubungkan domain luar), Daftar domain (cari satu nama .com), Transfer (form), Domain eksternal (daftar tab Domain luar), Early renewal (tombol Hubungi support).

## Yang ditambah

| Bagian | Isi |
|---|---|
| Daftar domain | Hasil pencarian menampilkan beberapa ekstensi sekaligus (.com, .id, .co.id, .net, .my.id) dengan status dan harga per tahun. Pilih satu atau lebih, ringkasan di bawah, lalu "Lanjut ke pemesanan" (`/pesan`). Ekstensi yang sudah dipakai ditandai dan tidak bisa dipilih. |
| Transfer | Setelah "Cek transfer", tampil hasil cek: syarat terpenuhi (domain terkunci dibuka, usia lebih dari 60 hari) dengan daftar centang, biaya, dan tambahan masa aktif 1 tahun. Kasus gagal (domain masih terkunci) menampilkan langkah perbaikan. Permintaan yang sudah jalan tampil sebagai daftar berstatus (Menunggu persetujuan, Diproses, Selesai). |
| Detail domain | Domain di daftar bisa dibuka ke halaman detail dengan tab Ringkasan, DNS, Nameserver, Pengaturan (kunci domain, perpanjang otomatis, kontak). |
| Kelola DNS | Tabel rekaman (A, AAAA, CNAME, MX, TXT) dengan tambah, ubah, hapus (konfirmasi). Validasi per jenis, misalnya A harus berupa alamat IPv4. Tombol "Pakai pengaturan Jagoan Hosting" mengisi A dan MX bawaan. Berlaku untuk domain dibeli dan domain luar. |
| Nameserver | Daftar nameserver bawaan dan opsi nameserver sendiri (2 sampai 4 isian). Domain luar menampilkan nameserver yang harus diarahkan, dengan status pengecekan (Menunggu, Aktif) dan tombol "Cek sekarang". |
| Domain eksternal | Hubungkan domain luar membuka alur: isi nama, tampil nameserver tujuan, cek status. Domain yang aktif muncul di Hosting dan Email sebagai pilihan domain. |
| Early renewal | Tetap lewat support, tetapi halaman menampilkan domain yang memenuhi syarat dengan sisa masa aktif, tombol "Ajukan lewat support" mengisi pesan chat otomatis. |
| Perpanjang | Dari daftar atau detail: dialog durasi (1 sampai 5 tahun), konfirmasi membuat tagihan di Akun > Tagihan (pola sama seperti Perpanjang hosting). |

Gaya: kartu putih, satu primary per halaman, tombol baris secondary, Hapus rekaman lewat ikon sampah berlabel.

## Pendekatan yang dipertimbangkan
1. **Halaman detail domain dengan tab (dipilih):** sama seperti detail hosting, pelanggan sudah mengenal polanya; DNS dan nameserver mendapat tempat sendiri.
2. DNS sebagai menu tersendiri di sidebar: lebih cepat dijangkau, tetapi menu bertambah dan memisahkan DNS dari domainnya.
3. Semua di dialog ManageDomain: kecil, tetapi tabel DNS tidak muat nyaman di HP.

## Keputusan saya (bisa diubah)
- Ekstensi contoh dan harganya karangan: .com Rp 165.000, .id Rp 235.000, .co.id Rp 330.000, .net Rp 185.000, .my.id Rp 25.000 per tahun.
- Rekaman DNS contoh diisi untuk satu domain; domain lain mulai dengan rekaman bawaan.
- Cek nameserver domain luar selalu menjadi Aktif pada klik kedua (simulasi).

## Diserahkan ke pembangun
Teks kosong, urutan kolom, nama berkas, pembagian komponen.

## Pengujian
Tes baru: multi-ekstensi dan pilihan, hasil cek transfer (lolos dan gagal), tambah/ubah/hapus rekaman DNS beserta validasi, nameserver sendiri, status cek domain luar, perpanjang membuat tagihan, early renewal mengisi chat. Ditambah audit tombol dan rute yang sudah ada untuk rute baru (`/domain/:id`, `/domain/:id/dns`, `/domain/:id/nameserver`, `/domain/:id/pengaturan`).
