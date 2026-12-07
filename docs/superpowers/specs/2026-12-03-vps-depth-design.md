# VPS: kedalaman fitur (tahap 3, menu keempat)

Status: disetujui pemilik dan sudah dibangun (275 tes hijau). Melanjutkan [panel-redesign](2026-12-03-panel-redesign-design.md) dan pola [hosting](2026-12-03-hosting-depth-design.md), [domain](2026-12-03-domain-depth-design.md), [email](2026-12-03-email-depth-design.md).

## Tujuan
Pelanggan bisa mengelola server VPS-nya dari panel: melihat daftar dan status, membuka detail (hostname, IP, OS, pemakaian), menyalakan atau mematikan server, masuk lewat konsol atau SSH, mengambil snapshot, mengatur firewall, memasang ulang OS, mengarahkan domain, mengubah paket, dan memperpanjang. Semua data contoh di memori; pemesanan tetap lewat `/pesan` yang ditahan.

## Bukan tujuan
Hypervisor sungguhan, konsol terminal yang benar-benar tersambung, grafik pemakaian real-time, jaringan privat, load balancer.

## Yang sudah ada
Server saya (keadaan kosong dengan ajakan ke Produk VPS) dan Produk VPS (tiga jenis, tiga paket harga per jenis, tombol ke `/pesan`).

## Yang ditambah

| Bagian | Isi |
|---|---|
| Server saya | Daftar server: nama, jenis produk, OS, IP, status (Berjalan, Mati, Sedang dipasang), masa aktif. "Kelola" membuka detail. Tombol "Beli server" menuju Produk VPS. Tanpa server: keadaan kosong yang sekarang. |
| Detail server | `/vps/:id` dengan tab Ringkasan, Konsol, Snapshot, Firewall, Jaringan, Pengaturan. Judul memakai nama server, di sampingnya lencana status dan tombol daya. |
| Ringkasan | Hostname, IP publik, OS, paket, lokasi, uptime, dan tiga meter pemakaian (CPU, RAM, disk) memakai pola meter hosting. |
| Kontrol daya | Tombol Nyalakan, Matikan, Restart. Matikan dan Restart meminta konfirmasi. Status berubah lewat keadaan antara ("Sedang memulai", "Sedang mati") sebelum akhir. |
| Konsol dan SSH | Konsol berupa kotak terminal contoh yang menampilkan login dan prompt, dengan tombol "Buka konsol" (simulasi, tanpa input sungguhan). Di bawahnya perintah SSH siap salin (`ssh root@IP`), daftar kunci SSH (tambah, hapus), dan "Reset kata sandi root" yang menampilkan kata sandi baru sekali di dialog. Server Windows menampilkan Remote Desktop (IP, pengguna) sebagai ganti SSH. |
| Snapshot | Daftar snapshot (nama, ukuran, tanggal), "Ambil snapshot" (batas 3, tombol nonaktif bila penuh), "Pulihkan" dan Hapus dengan konfirmasi. |
| Firewall | Aturan masuk: protokol, port, sumber, aksi. Tambah, ubah, hapus. Preset cepat (Web: 80 dan 443, SSH: 22, Email). Validasi port 1 sampai 65535 dan sumber berupa IP atau CIDR. |
| Jaringan | Domain forward: arahkan domain (dari daftar domain miliknya) ke IP server dengan satu tombol, yang menambah rekaman A di DNS domain tersebut. Reverse DNS (PTR) bisa diatur. |
| Pengaturan | Pasang ulang OS (pilih template: Ubuntu, Debian, AlmaLinux, Windows Server; konfirmasi dengan mengetik nama server, karena semua data hilang). Ganti nama dan hostname. Ubah paket (naik atau turun) dengan perbandingan harga. Batalkan layanan. |
| Perpanjang | Tombol di header detail: dialog durasi (1 sampai 3 tahun), konfirmasi membuat tagihan di Akun > Tagihan. |
| Early renewal | Tidak ada menu terpisah untuk VPS; perpanjang cukup dari detail. |

Gaya: kartu putih, satu primary per halaman, tombol baris secondary, ikon berlabel, danger hanya di konfirmasi (Matikan, Pasang ulang, Batalkan).

## Pendekatan yang dipertimbangkan
1. **Detail server bertab dengan simulasi status (dipilih):** pola sama seperti Hosting, Domain, Email; satu kerangka, tiap fitur punya tab sendiri; status daya disimulasikan dengan jeda singkat.
2. Satu halaman panjang berisi semua kartu: lebih sedikit klik, tetapi di HP terlalu panjang dan firewall serta snapshot tenggelam.
3. Konsol sungguhan lewat WebSocket: realistis, tetapi butuh backend dan di luar cakupan tahap ini.

## Keputusan saya (bisa diubah)
- Contoh data: dua server. `web-prod` (Cloud VPS KVM 2, Ubuntu 24.04, Berjalan, dengan 2 snapshot dan beberapa aturan firewall) dan `kantor-win` (VPS Windows 1, Mati).
- Batas snapshot 3 per server; batas kunci SSH tidak dibatasi.
- Lokasi contoh "Jakarta" untuk semua server.
- Perubahan status daya memakai jeda 1,5 detik di data contoh.
- Ubah paket hanya antar paket dalam jenis produk yang sama.

## Diserahkan ke pembangun
Teks konsol contoh, urutan kolom, nama berkas, pembagian komponen, nilai meter.

## Pengujian
Tes baru: daftar server dan status, keadaan kosong, tombol daya dan konfirmasi (keadaan antara), salin perintah SSH, tambah dan hapus kunci SSH, reset kata sandi root menampilkan sekali, batas snapshot, validasi aturan firewall dan preset, domain forward menambah rekaman A di DNS domain, pasang ulang OS meminta ketikan nama, ubah paket menampilkan selisih harga, perpanjang membuat tagihan, server Windows menampilkan Remote Desktop. Ditambah rute baru (`/vps/:id`, `/vps/:id/konsol`, `/snapshot`, `/firewall`, `/jaringan`, `/pengaturan`) di audit tombol dan tes rute.
