import { MessageCircle, Send, X } from 'lucide-react'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { IconButton } from '../ui/IconButton'
import { Logo } from '../ui/Logo'
import { cn } from '../ui/cn'

type Msg = { id: number; from: 'cs' | 'me'; text: string }
const TOPICS = ['Pilih paket hosting', 'Masalah pembayaran', 'Domain belum aktif']
const REPLY = 'Terima kasih, tim kami segera membalas. Sambil menunggu, kamu bisa buka tiket bantuan dari menu Tiket bantuan.'

type ChatCtx = { open: boolean; setOpen: (o: boolean) => void; draft: string; openWith: (text: string) => void }
const ChatContext = createContext<ChatCtx | null>(null)
export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const openWith = (text: string) => { setDraft(text); setOpen(true) }
  return <ChatContext.Provider value={{ open, setOpen, draft, openWith }}>{children}</ChatContext.Provider>
}
/** Membuka chat dari mana saja di dalam AppShell. */
export function useChat(): ChatCtx {
  const c = useContext(ChatContext)
  if (!c) throw new Error('useChat harus dipakai di dalam ChatProvider')
  return c
}

export function ChatWidget() {
  const shared = useContext(ChatContext)
  const local = useState(false)
  const [open, setOpen] = shared ? [shared.open, shared.setOpen] : local
  const [text, setText] = useState('')
  const draft = shared?.draft ?? ''
  useEffect(() => { if (draft) setText(draft) }, [draft])
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: 'cs', text: 'Halo, Sobat Jagoan! Ada yang bisa kami bantu? Pilih topik di bawah atau langsung tulis pertanyaanmu.' }])
  const seq = useRef(1)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { const el = body.current; if (el) el.scrollTop = el.scrollHeight }, [msgs, open])

  const send = (t: string) => {
    const v = t.trim()
    if (!v) return
    setMsgs((m) => [...m, { id: seq.current++, from: 'me', text: v }])
    setText('')
    setTimeout(() => setMsgs((m) => [...m, { id: seq.current++, from: 'cs', text: REPLY }]), 900)
  }

  return (
    <>
      {open && (
        <section role="dialog" aria-label="Chat dengan CS" className="fixed bottom-24 right-6 z-40 flex h-125 max-h-[calc(100dvh-8rem)] w-90 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-overlay max-md:inset-x-0 max-md:bottom-0 max-md:h-[70dvh] max-md:max-h-none max-md:w-auto max-md:max-w-none max-md:rounded-b-none">
          <div className="flex items-center gap-2.5 border-b border-line py-3.5 pl-4 pr-2">
            <span className="relative"><Logo variant="mark" className="size-9 rounded-sm" /><span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 size-3 rounded-pill border-2 border-surface bg-online" /></span>
            <div className="min-w-0 flex-1"><b className="block">Tim CS Jagoan</b><span className="text-caption text-ink-muted">Online · biasanya balas dalam 2 menit</span></div>
            <IconButton label="Tutup chat" icon={X} onClick={() => setOpen(false)} />
          </div>
          <div ref={body} className="flex flex-1 flex-col gap-2.5 overflow-auto bg-surface-subtle p-4">
            {msgs.map((m) => (
              <div key={m.id} className={cn('max-w-[84%] rounded-md border px-3 py-2.5', m.from === 'me' ? 'self-end border-transparent bg-brand-50' : 'border-line bg-surface')}>{m.text}</div>
            ))}
            {msgs.length === 1 && <div className="flex flex-wrap gap-1.5">{TOPICS.map((t) => <button key={t} type="button" onClick={() => send(t)} className="h-8 cursor-pointer rounded-pill border border-line-2 bg-surface px-3 text-caption-strong font-semibold text-ink-secondary hover:bg-surface-subtle">{t}</button>)}</div>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex items-center gap-2 border-t border-line py-2.5 pl-3.5 pr-2.5">
            <label htmlFor="chat-msg" className="sr-only">Tulis pesan</label>
            <input id="chat-msg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tulis pesan…" autoComplete="off" className="h-10 min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-ink-muted max-md:text-input-mobile" />
            <IconButton type="submit" label="Kirim pesan" icon={Send} variant="primary" />
          </form>
        </section>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-label="Chat dengan CS, sedang online" aria-expanded={open}
        className="fixed bottom-6 right-6 z-40 grid size-13 cursor-pointer place-items-center rounded-pill border-0 bg-brand-500 text-on-brand shadow-overlay hover:bg-brand-600 max-md:bottom-20 max-md:right-4">
        <MessageCircle size={22} strokeWidth={1.8} aria-hidden="true" />
        <span aria-hidden="true" className="absolute right-0.5 top-0.5 size-3 rounded-pill border-2 border-surface bg-online" />
      </button>
    </>
  )
}
