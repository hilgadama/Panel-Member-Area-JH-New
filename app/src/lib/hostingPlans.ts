import type { Plan } from '../pages/planCards'

/** Paket hosting (data contoh). Ringkasan `spec` dipakai di tempat lain, detailnya untuk halaman pilih paket. */
export const HOSTING_PLANS: Plan[] = [
  { name: 'Hosting Icon', spec: '1 website · 10 GB NVMe · SSL gratis', price: 25000 },
  { name: 'Hosting Superstar', spec: 'Website tanpa batas · 50 GB NVMe · backup harian', price: 55000 },
  { name: 'Hosting Legend', spec: 'Website tanpa batas · 100 GB NVMe · prioritas support', price: 95000 },
]

/** Satu baris fitur di kartu: bagian tebal, sisa kalimat, keterangan kecil, dan tooltip istilah bila perlu. */
export type Feature = { strong: string; text: string; sub?: string; tip?: { term: string; text: string } }
export type HostingDetail = { id: string; short: string; tagline: string; popular?: boolean; features: Feature[] }

const TIP = {
  inode: { term: 'Inode', text: 'Jumlah file dan folder yang boleh disimpan. Tanpa batas berarti kamu tidak perlu menghitung file.' },
  elementor: { term: 'Elementor Pro', text: 'Plugin untuk menyusun halaman WordPress dengan seret dan lepas, tanpa menulis kode.' },
  backup: { term: 'Backup harian', text: 'Salinan website dibuat otomatis setiap hari dan bisa dipulihkan kapan saja.' },
}

export const HOSTING_DETAILS: HostingDetail[] = [
  { id: 'icon', short: 'Icon', tagline: 'Pas untuk website pertamamu', features: [
    { strong: '10 GB', text: 'penyimpanan NVMe', sub: 'Inode tanpa batas', tip: TIP.inode },
    { strong: '1 Core', text: 'CPU' }, { strong: '1 GB', text: 'RAM' }, { strong: '1', text: 'website' },
    { strong: 'GRATIS', text: 'domain .my.id', sub: 'Senilai Rp 50.000' },
    { strong: 'GRATIS', text: 'SSL' },
  ] },
  { id: 'superstar', short: 'Superstar', tagline: 'Tetap cepat walau pengunjung ramai', popular: true, features: [
    { strong: '50 GB', text: 'penyimpanan NVMe', sub: 'Inode tanpa batas', tip: TIP.inode },
    { strong: '2 Core', text: 'CPU' }, { strong: '2 GB', text: 'RAM' }, { strong: 'Tanpa batas', text: 'website' },
    { strong: 'GRATIS', text: 'domain .com', sub: 'Senilai Rp 145.000' },
    { strong: 'GRATIS', text: 'Elementor Pro', tip: TIP.elementor },
    { strong: 'GRATIS', text: 'backup harian', tip: TIP.backup },
  ] },
  { id: 'legend', short: 'Legend', tagline: 'Performa lega untuk bisnis yang tumbuh', features: [
    { strong: '100 GB', text: 'penyimpanan NVMe', sub: 'Inode tanpa batas', tip: TIP.inode },
    { strong: '4 Core', text: 'CPU' }, { strong: '4 GB', text: 'RAM' }, { strong: 'Tanpa batas', text: 'website' },
    { strong: 'GRATIS', text: 'domain .com atau .id', sub: 'Senilai sampai Rp 210.000' },
    { strong: 'GRATIS', text: 'Elementor Pro', tip: TIP.elementor },
    { strong: 'GRATIS', text: 'backup harian', tip: TIP.backup },
  ] },
]

/** Tabel perbandingan di bawah kartu. Nilai `true` tampil sebagai centang, `false` sebagai tanda tidak termasuk. */
export const HOSTING_COMPARE: { group: string; rows: { label: string; values: (string | boolean)[] }[] }[] = [
  { group: 'Sumber daya', rows: [
    { label: 'Penyimpanan NVMe', values: ['10 GB', '50 GB', '100 GB'] },
    { label: 'CPU', values: ['1 Core', '2 Core', '4 Core'] },
    { label: 'RAM', values: ['1 GB', '2 GB', '4 GB'] },
    { label: 'Jumlah website', values: ['1', 'Tanpa batas', 'Tanpa batas'] },
    { label: 'Inode (jumlah file)', values: ['Tanpa batas', 'Tanpa batas', 'Tanpa batas'] },
    { label: 'Trafik bulanan', values: ['Tanpa batas', 'Tanpa batas', 'Tanpa batas'] },
  ] },
  { group: 'Gratis', rows: [
    { label: 'Domain', values: ['.my.id', '.com', '.com atau .id'] },
    { label: 'SSL', values: [true, true, true] },
    { label: 'Elementor Pro', values: [false, true, true] },
    { label: 'Backup', values: ['Mingguan', 'Harian', 'Harian'] },
    { label: 'Email bisnis', values: ['5 akun', 'Tanpa batas', 'Tanpa batas'] },
  ] },
  { group: 'Layanan', rows: [
    { label: 'Support 24 jam', values: [true, true, true] },
    { label: 'Prioritas support', values: [false, false, true] },
    { label: 'Garansi 30 hari uang kembali', values: [true, true, true] },
  ] },
]
