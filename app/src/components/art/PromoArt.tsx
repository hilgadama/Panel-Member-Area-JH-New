import { cn } from '../ui/cn'

/* Gambar vektor banner promo. Warna aksen diambil dari --promo-accent tema banner. */
const A = 'var(--promo-accent)'
const W = '#FFFFFF'
const LINE = { stroke: A, strokeOpacity: 0.22, strokeWidth: 1.5 }
const SOFT = { fill: A, fillOpacity: 0.14 }
const SHADOW = { filter: 'drop-shadow(0 10px 18px rgb(0 0 0 / 0.10))' }

function Hosting() {
  return (
    <>
      {/* Jendela browser berisi toko online yang sudah jadi */}
      <g style={SHADOW}>
        <rect x="70" y="26" width="240" height="190" rx="14" fill={W} {...LINE} />
      </g>
      <path d="M70 52h240" {...LINE} />
      <circle cx="86" cy="39" r="3.5" {...SOFT} /><circle cx="98" cy="39" r="3.5" {...SOFT} /><circle cx="110" cy="39" r="3.5" {...SOFT} />
      <rect x="128" y="34" width="120" height="10" rx="5" {...SOFT} />
      <rect x="86" y="66" width="208" height="56" rx="8" fill={A} fillOpacity={0.9} />
      <rect x="100" y="80" width="84" height="9" rx="4.5" fill={W} />
      <rect x="100" y="96" width="56" height="7" rx="3.5" fill={W} fillOpacity={0.7} />
      <path d="M226 116l20-24 14 16 9-10 25 18z" fill={W} fillOpacity={0.35} />
      {[86, 158, 230].map((x) => (
        <g key={x}>
          <rect x={x} y="134" width="64" height="62" rx="8" fill={W} {...LINE} />
          <rect x={x + 8} y="142" width="48" height="28" rx="5" {...SOFT} />
          <rect x={x + 8} y="178" width="32" height="6" rx="3" fill={A} fillOpacity={0.5} />
        </g>
      ))}
      {/* Kartu kecil: SSL aktif */}
      <g style={SHADOW}>
        <rect x="18" y="146" width="96" height="40" rx="10" fill={W} {...LINE} />
      </g>
      <rect x="28" y="156" width="20" height="20" rx="6" fill={A} />
      <path d="M33.5 166.5l3.5 3.5 6-7" fill="none" stroke={W} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="56" y="158" width="44" height="7" rx="3.5" fill={A} fillOpacity={0.55} />
      <rect x="56" y="169" width="30" height="6" rx="3" {...SOFT} />
    </>
  )
}

function Domain() {
  return (
    <>
      {/* Bilah alamat dengan nama domain baru */}
      <g style={SHADOW}>
        <rect x="40" y="54" width="268" height="52" rx="26" fill={W} {...LINE} />
      </g>
      <circle cx="68" cy="80" r="12" fill={A} />
      <path d="M62 80h12M68 74c3 3.5 3 8.5 0 12M68 74c-3 3.5-3 8.5 0 12" fill="none" stroke={W} strokeWidth="1.6" strokeLinecap="round" />
      <text x="90" y="87" fill={A} fontSize="19" fontWeight="700" fontFamily="inherit">namabisnis<tspan fillOpacity={0.55}>.id</tspan></text>
      <rect x="250" y="66" width="46" height="28" rx="14" fill={A} />
      <path d="M266 80h14M275 75l5 5-5 5" fill="none" stroke={W} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Pilihan ekstensi */}
      {([['.id', 40, true], ['.com', 104, false], ['.co.id', 178, false], ['.my.id', 40, false], ['.web.id', 122, false]] as const).map(([t, x, on], k) => {
        const y = k < 3 ? 124 : 168
        const w = t.length * 11 + 28
        return (
          <g key={t}>
            <rect x={x} y={y} width={w} height="32" rx="10" fill={on ? A : W} {...LINE} />
            <text x={x + w / 2} y={y + 21} textAnchor="middle" fill={on ? W : A} fontSize="14" fontWeight="700" fontFamily="inherit">{t}</text>
          </g>
        )
      })}
    </>
  )
}

function Vps() {
  return (
    <>
      {/* Tiga unit server bertumpuk */}
      {[40, 92, 144].map((y, k) => (
        <g key={y}>
          <g style={SHADOW}><rect x="120" y={y} width="180" height="44" rx="10" fill={W} {...LINE} /></g>
          {[0, 1, 2, 3].map((j) => <rect key={j} x={136 + j * 10} y={y + 12} width="5" height="20" rx="2.5" {...SOFT} />)}
          <rect x="190" y={y + 18} width="60" height="8" rx="4" {...SOFT} />
          <circle cx="268" cy={y + 22} r="5" fill={A} fillOpacity={k === 2 ? 0.3 : 1} />
          <circle cx="284" cy={y + 22} r="5" {...SOFT} />
        </g>
      ))}
      {/* Terminal */}
      <g style={SHADOW}>
        <rect x="20" y="96" width="150" height="100" rx="12" fill="#1F1D1B" />
      </g>
      <circle cx="34" cy="110" r="3" fill={W} fillOpacity={0.3} /><circle cx="44" cy="110" r="3" fill={W} fillOpacity={0.3} /><circle cx="54" cy="110" r="3" fill={W} fillOpacity={0.3} />
      <text x="34" y="138" fill={W} fillOpacity={0.9} fontSize="12" fontFamily="ui-monospace, monospace"><tspan fill={A} style={{ filter: 'brightness(1.6)' }}>root@vps</tspan>:~$</text>
      <rect x="34" y="150" width="96" height="7" rx="3.5" fill={W} fillOpacity={0.25} />
      <rect x="34" y="164" width="70" height="7" rx="3.5" fill={W} fillOpacity={0.25} />
      <rect x="34" y="178" width="8" height="10" fill={W} fillOpacity={0.8} />
    </>
  )
}

export function PromoArt({ kind, className }: { kind: 'hosting' | 'domain' | 'vps'; className?: string }) {
  const Part = { hosting: Hosting, domain: Domain, vps: Vps }[kind]
  return (
    <svg viewBox="0 0 320 210" aria-hidden="true" className={cn('block', className)} preserveAspectRatio="xMaxYMax meet">
      <Part />
    </svg>
  )
}
