import { Plus } from 'lucide-react'
import { useEffect, useState, type DependencyList, type ReactNode } from 'react'
import { useAsync } from '../../api/useAsync'
import { Illustration, type IllustrationKind } from '../art/Illustration'
import { PageHeader } from '../layout/Page'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { DataList, type Col } from '../ui/DataList'
import { Field, Select, TextArea, TextInput } from '../ui/Field'
import { ListSkeleton } from '../ui/Skeleton'
import { UnderlineTabs } from '../ui/Tabs'
import { useToast } from '../ui/Toast'

export type FieldDef = { name: string; label: string; type?: 'text' | 'textarea' | 'select'; options?: string[]; placeholder?: string; required?: boolean; hint?: string; optional?: boolean }
type Values = Record<string, string>
export type ConfirmOpts = { title: string; text: string; confirm: string; toast: string }
export type ResourceCtx<T> = {
  rows: T[]
  setRows: (r: T[]) => void
  update: (row: T) => void
  confirmRemove: (row: T, o: ConfirmOpts) => void
  toast: (m: string) => void
}

type Create<T> = {
  label: string; title: string; description?: string; submit: string; fields: FieldDef[]
  make: (v: Values, rows: T[]) => T | Promise<T>; toast: (r: T) => string
  /** Bila ada, hasilnya ditampilkan sekali di dialog terpisah (mis. token rahasia). */
  reveal?: (r: T) => { title: string; text: string; value: string }
}

export type ResourcePageProps<T extends { id: string }> = {
  title: string
  description?: string
  load: () => Promise<T[]>
  deps?: DependencyList
  columns: Col<T>[]
  empty: { kind: IllustrationKind; title: string; text: string }
  create?: Create<T>
  actions?: (row: T, ctx: ResourceCtx<T>) => ReactNode
  tabs?: { id: string; label: string }[]
  defaultTab?: string
  /** Tampilkan `tabs` sebagai dropdown berlabel ini, bukan deretan tab. */
  selectLabel?: string
  filter?: (row: T, tab: string) => boolean
  /** Isi pengganti daftar untuk tab tertentu; kembalikan undefined untuk memakai daftar biasa. */
  tabContent?: (tab: string) => ReactNode | undefined
  headerActions?: ReactNode | ((rows: T[]) => ReactNode)
  before?: ReactNode | ((rows: T[]) => ReactNode)
  after?: ReactNode
  emptyAction?: ReactNode
  revalidateKey?: unknown
  /** Dipanggil setelah baris dihapus lewat konfirmasi. */
  onRemove?: (row: T) => void
  tableLabel?: string
}

export function ResourcePage<T extends { id: string }>({ title, description, load, deps = [], columns, empty, create, actions, tabs, defaultTab, selectLabel, filter, tabContent, headerActions, before, after, emptyAction, revalidateKey, onRemove, tableLabel }: ResourcePageProps<T>) {
  const toast = useToast()
  const { data, loading } = useAsync(load, deps, revalidateKey)
  const [rows, setRows] = useState<T[] | null>(null)
  const [tab, setTab] = useState(defaultTab ?? tabs?.[0]?.id ?? '')
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState<{ row: T; o: ConfirmOpts } | null>(null)
  const [revealed, setRevealed] = useState<{ title: string; text: string; value: string } | null>(null)
  useEffect(() => { if (data) setRows(data) }, [data])

  if (loading || !rows) return <ListSkeleton />

  const ctx: ResourceCtx<T> = {
    rows, setRows,
    update: (r) => setRows(rows.map((x) => (x.id === r.id ? r : x))),
    confirmRemove: (row, o) => setConfirm({ row, o }),
    toast: (m) => toast.show(m),
  }
  const visible = tabs && filter ? rows.filter((r) => filter(r, tab)) : rows
  const createButton = create && <Button variant="primary" onClick={() => setOpen(true)}><Plus size={16} strokeWidth={2.2} aria-hidden="true" />{create.label}</Button>

  return (
    <>
      <PageHeader title={title} description={description} actions={<>{typeof headerActions === 'function' ? headerActions(rows) : headerActions}{rows.length > 0 && createButton}</>} />
      {typeof before === 'function' ? before(rows) : before}
      {tabs && (selectLabel ? (
        <div className="mb-4 w-56 max-w-full">
          <Field id="filter-daftar" label={selectLabel}><Select id="filter-daftar" value={tab} onChange={(e) => setTab(e.target.value)}>{tabs.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</Select></Field>
        </div>
      ) : <div className="mb-4"><UnderlineTabs tabs={tabs} value={tab} onChange={setTab} label={title} /></div>)}
      {tabContent?.(tab) ?? (rows.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-line-2 bg-surface px-6 py-12 text-center">
          <div className="w-64 max-w-full"><Illustration kind={empty.kind} /></div>
          <div className="flex max-w-sm flex-col gap-1"><h2 className="text-title font-semibold">{empty.title}</h2><p className="text-ink-muted">{empty.text}</p></div>
          {createButton ?? emptyAction}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-lg border border-line bg-surface px-6 py-10 text-center text-ink-muted">Belum ada yang cocok di pilihan ini.</div>
      ) : (
        <DataList rows={visible} columns={columns} label={tableLabel ?? title} actions={actions ? (r) => actions(r, ctx) : undefined} />
      ))}

      {after}

      {create && <CreateDialog<T> key={open ? 'o' : 'c'} open={open} cfg={create} onClose={() => setOpen(false)} onCreated={(r) => { setRows([r, ...rows]); setOpen(false); if (create.reveal) setRevealed(create.reveal(r)); else toast.show(create.toast(r)) }} rows={rows} />}

      <Dialog open={!!revealed} title={revealed?.title ?? ''} onClose={() => setRevealed(null)}
        footer={<Button variant="primary" onClick={() => setRevealed(null)}>Selesai</Button>}>
        <div className="flex flex-col gap-3 pb-1">
          <p className="text-ink-secondary">{revealed?.text}</p>
          <div className="flex items-center gap-2 rounded-sm border border-line bg-surface-subtle p-2 pl-3">
            <code className="min-w-0 flex-1 break-all font-mono text-mono">{revealed?.value}</code>
            <Button size="sm" onClick={() => { void navigator.clipboard?.writeText(revealed?.value ?? ''); toast.show('Token disalin') }}>Salin</Button>
          </div>
        </div>
      </Dialog>

      <Dialog open={!!confirm} title={confirm?.o.title ?? ''} onClose={() => setConfirm(null)}
        footer={<><Button variant="ghost" onClick={() => setConfirm(null)}>Batal</Button><Button variant="danger" onClick={() => { if (!confirm) return; setRows(rows.filter((x) => x.id !== confirm.row.id)); onRemove?.(confirm.row); toast.show(confirm.o.toast); setConfirm(null) }}>{confirm?.o.confirm}</Button></>}>
        <p className="text-ink-secondary">{confirm?.o.text}</p>
      </Dialog>
    </>
  )
}

function CreateDialog<T extends { id: string }>({ open, cfg, onClose, onCreated, rows }: { open: boolean; cfg: Create<T>; onClose: () => void; onCreated: (r: T) => void; rows: T[] }) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(cfg.fields.map((f) => [f.name, f.type === 'select' ? f.options?.[0] ?? '' : ''])))
  const [errors, setErrors] = useState<Values>({})
  const [busy, setBusy] = useState(false)
  const submit = async () => {
    const next: Values = {}
    cfg.fields.forEach((f) => { if (f.required && !values[f.name]?.trim()) next[f.name] = `Isi ${f.label.toLowerCase()} dulu.` })
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    const made = await cfg.make(values, rows)
    setBusy(false)
    onCreated(made)
  }
  return (
    <Dialog open={open} title={cfg.title} description={cfg.description} onClose={onClose}
      footer={<><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="primary" disabled={busy} onClick={submit}>{busy ? 'Memproses…' : cfg.submit}</Button></>}>
      <form className="flex flex-col gap-4 pb-1" onSubmit={(e) => { e.preventDefault(); void submit() }}>
        {cfg.fields.map((f) => {
          const id = `f-${f.name}`
          const common = { id, value: values[f.name], invalid: !!errors[f.name] }
          const set = (v: string) => setValues((s) => ({ ...s, [f.name]: v }))
          return (
            <Field key={f.name} id={id} label={f.label} optional={f.optional} error={errors[f.name]} hint={f.hint}>
              {f.type === 'textarea' ? <TextArea {...common} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} />
                : f.type === 'select' ? <Select id={id} value={values[f.name]} onChange={(e) => set(e.target.value)}>{f.options?.map((o) => <option key={o}>{o}</option>)}</Select>
                : <TextInput {...common} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} />}
            </Field>
          )
        })}
        <button type="submit" className="sr-only" tabIndex={-1}>Kirim</button>
      </form>
    </Dialog>
  )
}
