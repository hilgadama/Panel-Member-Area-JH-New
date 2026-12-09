import { useId } from 'react'

/* Ilustrasi kartu produk di beranda: gaya semi-3D (bidang depan bergradasi, sisi lebih gelap, sorot di tepi atas,
 * bayangan lantai lembut), bukan render 3D. Diam = gambar utuh; saat kartu (.group) di-hover atau difokus, bagian-bagiannya
 * bergerak seperti GIF pendek. Animasinya ada di index.css (kelas sc-*) dan mati bila pengguna meminta gerak dikurangi. */

export type SceneKind = 'domain' | 'hosting' | 'vps'

const Ground = ({ cx, cy, rx, ry = 7, o = 0.22 }: { cx: number; cy: number; rx: number; ry?: number; o?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#0B1020" opacity={o} />
)

function Domain({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E9EEF9" /></linearGradient>
        <radialGradient id={`${id}-globe`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#8FB4FF" /><stop offset="0.55" stopColor="#3A6FE0" /><stop offset="1" stopColor="#1E3F9E" /></radialGradient>
        <linearGradient id={`${id}-chip`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3DDC97" /><stop offset="1" stopColor="#17A86B" /></linearGradient>
      </defs>

      {/* Bola dunia */}
      <g className="sc-float" style={{ animationDelay: '0.2s' }}>
        <Ground cx={70} cy={160} rx={30} />
        <circle cx="70" cy="112" r="34" fill={`url(#${id}-globe)`} />
        <g fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.4">
          <ellipse className="sc-turn" cx="70" cy="112" rx="14" ry="34" />
          <ellipse className="sc-turn" style={{ animationDelay: '-0.6s' }} cx="70" cy="112" rx="26" ry="34" />
          <path d="M37 100h66M37 124h66M70 78v68" />
        </g>
        <ellipse cx="58" cy="94" rx="11" ry="6" fill="#FFFFFF" opacity="0.35" transform="rotate(-30 58 94)" />
      </g>

      {/* Kolom alamat bertumpuk: alas gelap di bawah memberi kesan tebal */}
      <g className="sc-float">
        <Ground cx={196} cy={120} rx={92} ry={8} o={0.18} />
        <rect x="104" y="64" width="184" height="46" rx="23" fill="#1E3F9E" />
        <rect x="104" y="56" width="184" height="46" rx="23" fill={`url(#${id}-bar)`} />
        <rect x="112" y="58" width="168" height="4" rx="2" fill="#FFFFFF" opacity="0.9" />
        <circle cx="128" cy="79" r="11" fill="#E6EDFF" />
        <path d="M124 79.5v-2.5a4 4 0 0 1 8 0v2.5" fill="none" stroke="#3A6FE0" strokeWidth="1.8" />
        <rect x="122.5" y="79" width="11" height="8" rx="2" fill="#3A6FE0" />
        <text x="147" y="84.5" fontFamily="Karla Variable, Karla, sans-serif" fontSize="15" fontWeight="700" fill="#1D1F22">namabisnis<tspan fill="#3A6FE0">.id</tspan></text>
        {/* Penutup yang menyusut dari kanan = efek mengetik saat hover */}
        <rect className="sc-type" x="145" y="68" width="100" height="22" fill="#F7F9FE" />
        <rect className="sc-caret" x="246" y="71" width="2" height="17" rx="1" fill="#3A6FE0" />
        <circle cx="270" cy="79" r="12" fill="#3A6FE0" />
        <path d="M265 79h9m-3.5-4 4 4-4 4" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Chip "Tersedia" muncul setelah selesai mengetik */}
      <g className="sc-pop" style={{ animationDelay: '1.5s' }}>
        <rect x="200" y="114" width="86" height="28" rx="14" fill="#0E7A4F" />
        <rect x="200" y="110" width="86" height="28" rx="14" fill={`url(#${id}-chip)`} />
        <circle cx="215" cy="124" r="7" fill="#FFFFFF" />
        <path d="m211.5 124 2.5 2.5 4.5-5" fill="none" stroke="#17A86B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="227" y="128.5" fontFamily="Karla Variable, Karla, sans-serif" fontSize="12" fontWeight="700" fill="#FFFFFF">Tersedia</text>
      </g>

      {/* Ekstensi melayang */}
      {[{ x: 118, y: 22, t: '.com', d: '0s' }, { x: 248, y: 18, t: '.co.id', d: '0.5s' }].map((c) => (
        <g key={c.t} className="sc-float" style={{ animationDelay: c.d }}>
          <rect x={c.x} y={c.y + 3} width={c.t.length * 8 + 16} height="22" rx="11" fill="#1E3F9E" opacity="0.5" />
          <rect x={c.x} y={c.y} width={c.t.length * 8 + 16} height="22" rx="11" fill="#FFFFFF" />
          <text x={c.x + 8} y={c.y + 15} fontFamily="Karla Variable, Karla, sans-serif" fontSize="11.5" fontWeight="700" fill="#3A6FE0">{c.t}</text>
        </g>
      ))}
    </>
  )
}

function Hosting({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFF1E8" /></linearGradient>
        <linearGradient id={`${id}-hero`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF9A5C" /><stop offset="1" stopColor="#E2551C" /></linearGradient>
        <linearGradient id={`${id}-cloud`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFD9C4" /></linearGradient>
      </defs>

      {/* Awan di belakang */}
      <g className="sc-float" style={{ animationDelay: '0.8s' }} opacity="0.9">
        <path d="M232 52a16 16 0 0 1 30-6 13 13 0 0 1 18 12h-48z" fill={`url(#${id}-cloud)`} />
      </g>
      <g className="sc-float" style={{ animationDelay: '0.3s' }} opacity="0.75">
        <path d="M30 70a12 12 0 0 1 22-4 10 10 0 0 1 14 9H30z" fill={`url(#${id}-cloud)`} />
      </g>

      {/* Jendela website dengan ketebalan */}
      <Ground cx={160} cy={166} rx={100} ry={8} />
      <rect x="66" y="40" width="188" height="122" rx="12" fill="#B9471A" />
      <rect x="66" y="34" width="188" height="122" rx="12" fill={`url(#${id}-win)`} />
      <path d="M66 54h188" stroke="#F3D3C0" />
      {[80, 91, 102].map((x) => <circle key={x} cx={x} cy="44" r="3.2" fill="#F3B596" />)}
      <rect x="118" y="40" width="96" height="8" rx="4" fill="#FBE3D4" />

      <g className="sc-build" style={{ animationDelay: '0.1s' }}>
        <rect x="78" y="62" width="164" height="38" rx="7" fill={`url(#${id}-hero)`} />
        <rect x="88" y="72" width="70" height="7" rx="3.5" fill="#FFFFFF" />
        <rect x="88" y="84" width="46" height="5" rx="2.5" fill="#FFFFFF" opacity="0.7" />
        <circle cx="218" cy="81" r="11" fill="#FFFFFF" opacity="0.3" />
      </g>
      {[78, 135, 192].map((x, i) => (
        <g key={x} className="sc-build" style={{ animationDelay: `${0.35 + i * 0.18}s` }}>
          <rect x={x} y="108" width="50" height="38" rx="6" fill="#FFFFFF" stroke="#F3D3C0" />
          <rect x={x + 6} y="114" width="38" height="16" rx="3" fill="#FDE4D5" />
          <rect x={x + 6} y="135" width="24" height="4" rx="2" fill="#F0A178" />
        </g>
      ))}

      {/* Pil "Online" dengan titik berdenyut */}
      <g className="sc-pop" style={{ animationDelay: '1.1s' }}>
        <rect x="214" y="18" width="82" height="28" rx="14" fill="#13202B" opacity="0.35" transform="translate(0 4)" />
        <rect x="214" y="18" width="82" height="28" rx="14" fill="#FFFFFF" />
        <circle className="sc-pulse" cx="230" cy="32" r="5" fill="#1FB26B" />
        <text x="241" y="36.5" fontFamily="Karla Variable, Karla, sans-serif" fontSize="12" fontWeight="700" fill="#1D1F22">Online</text>
      </g>

      {/* Bilah unggah */}
      <g>
        <rect x="24" y="118" width="64" height="34" rx="10" fill="#B9471A" transform="translate(0 4)" />
        <rect x="24" y="118" width="64" height="34" rx="10" fill="#FFFFFF" />
        <path d="M37 139v-9m-4 4 4-4 4 4" fill="none" stroke="#E2551C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="48" y="132" width="32" height="5" rx="2.5" fill="#FBE3D4" />
        <rect className="sc-fill" x="48" y="132" width="32" height="5" rx="2.5" fill="#E2551C" />
      </g>
    </>
  )
}

function Vps({ id }: { id: string }) {
  /* Tiga unit server isometrik: atas (terang), depan (gradasi), samping (gelap). */
  const unit = (y: number, i: number) => (
    <g key={y}>
      <path d={`M110 ${y}l50-18 72 0-50 18z`} fill="#4B5568" />
      <path d={`M110 ${y}h72v26h-72z`} fill={`url(#${id}-front)`} />
      <path d={`M182 ${y}l50-18v26l-50 18z`} fill="#1A2030" />
      <rect x="118" y={y + 8} width="34" height="4" rx="2" fill="#5D6880" />
      <rect x="118" y={y + 15} width="22" height="4" rx="2" fill="#5D6880" />
      <circle className="sc-blink" style={{ animationDelay: `${i * 0.25}s` }} cx="166" cy={y + 13} r="3.2" fill="#3DDC97" />
      <circle className="sc-blink" style={{ animationDelay: `${i * 0.25 + 0.4}s` }} cx="175" cy={y + 13} r="3.2" fill="#FF8A4C" />
    </g>
  )
  return (
    <>
      <defs>
        <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38415A" /><stop offset="1" stopColor="#262D40" /></linearGradient>
        <linearGradient id={`${id}-gauge`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3DDC97" /><stop offset="0.6" stopColor="#FFC547" /><stop offset="1" stopColor="#FF6B4A" /></linearGradient>
      </defs>

      {/* Aliran data */}
      <path className="sc-dash" d="M24 150c30-30 50-10 82-34" fill="none" stroke="#FF8A4C" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round" opacity="0.8" />
      <path className="sc-dash" style={{ animationDelay: '-0.5s' }} d="M240 40c20 10 30 26 56 20" fill="none" stroke="#3DDC97" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round" opacity="0.7" />

      <Ground cx={170} cy={168} rx={74} ry={9} o={0.45} />
      <g className="sc-float">
        {unit(126, 2)}
        {unit(96, 1)}
        {unit(66, 0)}
        <path d="M110 66l50-18 72 0-50 18z" fill="#6A768F" />
        <path d="M118 63l40-14" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Pengukur performa: jarum naik saat hover */}
      <g>
        <rect x="20" y="30" width="80" height="58" rx="12" fill="#0E1220" opacity="0.6" transform="translate(0 4)" />
        <rect x="20" y="30" width="80" height="58" rx="12" fill="#FFFFFF" />
        <path d="M36 74a24 24 0 0 1 48 0" fill="none" stroke="#E8ECF4" strokeWidth="7" strokeLinecap="round" />
        <path d="M36 74a24 24 0 0 1 48 0" fill="none" stroke={`url(#${id}-gauge)`} strokeWidth="7" strokeLinecap="round" />
        <g className="sc-needle" style={{ transformOrigin: '60px 74px', transformBox: 'view-box' }}>
          <path d="M60 74 60 54" stroke="#1D1F22" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <circle cx="60" cy="74" r="4" fill="#1D1F22" />
        <text x="60" y="44" textAnchor="middle" fontFamily="Karla Variable, Karla, sans-serif" fontSize="9" fontWeight="700" fill="#62666D">PERFORMA</text>
      </g>

      {/* Chip root */}
      <g className="sc-pop" style={{ animationDelay: '0.9s' }}>
        <rect x="236" y="104" width="68" height="26" rx="13" fill="#0E1220" opacity="0.6" transform="translate(0 4)" />
        <rect x="236" y="104" width="68" height="26" rx="13" fill="#FFFFFF" />
        <text x="248" y="121" fontFamily="ui-monospace, Menlo, monospace" fontSize="11" fontWeight="700" fill="#1D1F22"><tspan fill="#17A86B">$</tspan> root</text>
      </g>
    </>
  )
}

export function ProductScene({ kind }: { kind: SceneKind }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 320 176" className="scene block size-full overflow-visible" aria-hidden="true">
      {kind === 'domain' ? <Domain id={id} /> : kind === 'hosting' ? <Hosting id={id} /> : <Vps id={id} />}
    </svg>
  )
}
