import { greeting } from './format'

/** Hari ke berapa dalam setahun, supaya sapaan berganti tiap hari dan tetap sama sepanjang hari itu. */
export function dayOfYear(d: Date) {
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86_400_000)
}

/** Sapaan Beranda untuk pelanggan yang sudah punya layanan. */
export function sapaanAktif(d: Date, nama: string, todo: number) {
  const salam = greeting(d)
  const judul = [
    `${salam}, ${nama}`,
    `Halo lagi, ${nama}`,
    `Apa kabar, ${nama}?`,
    `Senang ketemu lagi, ${nama}`,
    `Hai ${nama}, semoga harimu lancar`,
    `${salam}, ${nama}. Semangat ya`,
    `Hai ${nama}, ada yang bisa dibantu?`,
  ][dayOfYear(d) % 7]
  const sub = todo > 0 ? `Ada ${todo} hal yang perlu kamu urus. Selebihnya aman, layananmu berjalan normal.` : 'Semua layananmu aman dan berjalan normal. Tinggal santai.'
  return { judul, sub }
}

/** Sapaan Beranda untuk akun yang belum punya layanan: hangat, tanpa mendorong untuk membeli. */
export function sapaanBaru(d: Date, nama: string) {
  return [
    { judul: `Hai ${nama}, mau bikin apa hari ini?`, sub: 'Pilih yang paling kamu butuhkan dulu. Sisanya bisa menyusul kapan saja.' },
    { judul: `Halo ${nama}! Yuk wujudkan ide online-mu`, sub: 'Website butuh alamat (domain) dan tempat tinggal (hosting). Mulai dari salah satunya juga boleh.' },
    { judul: `Senang banget kamu di sini, ${nama}`, sub: 'Akunmu masih kosong, jadi kita mulai dari awal. Tenang, tidak ada yang rumit.' },
    { judul: `${nama}, siap bawa bisnismu online?`, sub: 'Bisa website, toko online, atau email bisnis. Pilih satu, kami temani sampai jalan.' },
    { judul: `Hai ${nama}, kita mulai bareng yuk`, sub: 'Cerita online bisnismu bisa dimulai dari mana saja. Lihat-lihat dulu juga tidak apa-apa.' },
    { judul: `Halo ${nama}, punya ide yang mau jalan?`, sub: 'Mulai dari alamat website, tempat menyimpannya, atau langsung dibantu AI.' },
    { judul: `Selamat datang, ${nama}! Santai, kami temani`, sub: 'Tidak perlu paham teknis. Pilih yang paling dekat dengan rencanamu.' },
  ][dayOfYear(d) % 7]
}
