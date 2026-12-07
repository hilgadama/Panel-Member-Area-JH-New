# Struktur menu baru dan gaya bento

Status: disetujui pemilik dan sudah dibangun (291 tes hijau). Mengubah menu dari [panel-redesign](2026-12-03-panel-redesign-design.md); fitur di dalam tiap menu (tahap 3) tidak berubah.

## Tujuan
Menu utama langsung menunjukkan apa yang pelanggan punya, bukan daftar halaman. Tampilan berganti ke gaya referensi: sidebar gelap melayang, area kanan berupa kartu bento di atas latar abu-abu.

## Menu

| Menu | Klik menu utama | Isi dropdown |
|---|---|---|
| Beranda | Beranda | - |
| **Website** (dulu Hosting) | Daftar hosting yang dibeli. Tiap hosting bisa dibuka (accordion) menampilkan website di dalamnya; tombol Kelola menuju detail hosting. | WordPress, AI Builder, PHP/HTML, Web apps, Migrasi |
| **Domain** | Daftar domain aktif, dengan tab Domain luar dan Early renewal di halaman yang sama | Cari domain, Transfer, DNS |
| **VPS** | Daftar server | tanpa dropdown |
| **Email** | Daftar layanan email | tanpa dropdown |
| Addon | Addon | - |
| Support, Integrasi | tetap | tetap |

Keputusan saya (bisa diubah):
- Rute tetap `/hosting/...`, `/domain/...`; hanya label menjadi "Website". Tidak ada rute yang rusak.
- Dropdown jenis website membuka daftar website jenis itu di semua hosting, dengan tombol "Buat website" yang sudah memilih jenis tersebut. "Web apps" = aplikasi Docker yang sekarang.
- "DNS" di dropdown Domain membuka daftar domain; memilih satu masuk ke tab DNS domain itu.
- "Perpanjang" hosting pindah ke tombol di baris hosting dan detail (sudah ada di detail). "Beli email" dan "Produk VPS" menjadi tombol "Beli" di header halaman daftar.
- Early renewal email tetap dijangkau dari detail layanan email (Perpanjang); halaman terpisahnya dihapus dari menu. Early renewal domain jadi tab di Domain.

## Akun tanpa layanan
Klik Website, VPS, atau Email saat belum punya layanan: halaman menampilkan kartu daftar harga layanan itu (Website: paket hosting; VPS: tiga jenis; Email: tiga paket; Domain: kolom cari domain). Tombol "Pesan" menuju `/pesan` (ditahan). Begitu layanan ada, halaman berubah menjadi daftar.

## Pencarian
Tombol Cari pindah dari sidebar ke topbar, di samping ikon notifikasi (⌘K tetap).

## Beranda
Kartu "Lengkapi akunmu" dibuat mencolok: kartu gelap penuh (gaya "Go Premium" di referensi) dengan progres, daftar langkah tersisa, dan satu tombol utama. Hilang setelah semua langkah selesai.

## Gaya
- Latar halaman abu-abu dari token design system (`canvas`), bukan lagi panel putih besar.
- Sidebar gelap berbentuk kartu bersudut besar yang melayang dengan jarak dari tepi layar. Saat diringkas menjadi rail ikon, panel submenu (detail hosting, domain, dst) muncul menempel di sebelahnya, sama gelap dan satu bentuk, tanpa potongan putih di antaranya.
- Topbar transparan di atas latar abu-abu (breadcrumb, cari, notifikasi, akun), tanpa kotak putih membungkus.
- Konten disusun sebagai kartu putih bersudut besar (bento); tiap bagian halaman adalah kartu sendiri, beranda memakai grid bento.
- Mode Gelap ikut: latar abu gelap, kartu satu tingkat lebih terang, sidebar tetap gelap.

## Bukan tujuan
Backend, mengubah isi fitur tiap menu, mengubah rute, Login/Daftar/pesan (tetap ditahan).

## Urutan pengerjaan (usulan, tiap tahap tes hijau)
1. Struktur menu dan halaman utama (Website, Domain, VPS, Email, keadaan tanpa layanan), tombol cari di topbar.
2. Gaya bento: shell, sidebar melayang, submenu seamless, kartu, Beranda dan kartu "Lengkapi akunmu".
3. Cek browser terang, gelap, dan HP; perbarui tes, ledger, memori.

## Pengujian
Tes baru: menu Website membuka daftar hosting dengan accordion website; dropdown jenis website; Domain dengan tab Domain luar dan Early renewal; VPS dan Email tanpa dropdown; kartu harga untuk skenario baru; tombol cari di topbar; kartu Lengkapi akunmu. Tes menu, crumbs, rute, dan audit tombol yang ada disesuaikan.
