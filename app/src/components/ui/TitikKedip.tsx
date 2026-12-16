/** Titik merah berkedip di sudut tombol: penanda hal yang sebaiknya segera dilakukan. Induknya harus `relative`. */
export function TitikKedip() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute -right-1 -top-1 flex size-3">
      <span className="absolute inset-0 animate-ping rounded-pill bg-critical opacity-75 motion-reduce:animate-none" />
      <span className="relative size-3 rounded-pill border-2 border-surface bg-critical" />
    </span>
  )
}
