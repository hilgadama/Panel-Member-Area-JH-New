import { useLocation } from 'react-router-dom'
import { Illustration } from '../components/art/Illustration'
import { LinkButton } from '../components/ui/Button'

export function BelumDibuat({ notFound }: { notFound?: boolean }) {
  const { pathname } = useLocation()
  const text = notFound ? 'Alamat ini tidak ada di panel. Mungkin sudah dipindah atau salah ketik.'
    : /^\/(masuk|daftar)/.test(pathname) ? 'Halaman masuk dan daftar dibuat di tahap berikutnya.'
    : /^\/pesan/.test(pathname) ? 'Form pesan layanan dibuat di tahap berikutnya.'
    : 'Desainnya belum ada. Untuk sementara kembali ke Ringkasan.'
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-12 text-center">
      <div className="w-64 max-w-full"><Illustration kind="kosong" /></div>
      <div className="flex flex-col gap-1"><h1 className="text-heading font-bold">{notFound ? 'Halaman tidak ditemukan' : 'Halaman ini belum dibuat'}</h1><p className="text-ink-muted">{text}</p></div>
      <LinkButton to="/" variant="primary">Kembali ke Ringkasan</LinkButton>
    </div>
  )
}
