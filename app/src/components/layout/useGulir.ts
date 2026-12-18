import { useEffect, useState } from 'react'

/** True setelah halaman di-scroll melewati `batas` piksel; dipakai untuk memindahkan menu akun dari bilah atas ke sidebar. */
export function useGulir(batas = 64): boolean {
  const [gulir, setGulir] = useState(() => window.scrollY > batas)
  useEffect(() => {
    const cek = () => setGulir(window.scrollY > batas)
    cek()
    window.addEventListener('scroll', cek, { passive: true })
    return () => window.removeEventListener('scroll', cek)
  }, [batas])
  return gulir
}
