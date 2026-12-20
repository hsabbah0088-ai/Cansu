'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

type Msg = { id: string; rol: string; icerik: string; created_at: string }

export default function AdminChatDetail() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  async function load() {
    const res = await fetch(`/api/admin/chats/${id}`)
    if (res.status === 401) {
      router.push('/admin')
      return
    }
    const data = await res.json()
    setMessages(data.messages ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text) return
    setInput('')
    await fetch(`/api/admin/chats/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mesaj: text }),
    })
    load()
  }

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <button onClick={() => router.push('/admin')} className="text-slate-500 hover:text-slate-800">
          ← Geri
        </button>
        <div className="font-semibold text-slate-800">Sohbet #{id.slice(0, 8)}</div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          {loading && <div className="text-center text-sm text-slate-500">Yükleniyor...</div>}
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                  m.rol === 'user'
                    ? 'rounded-br-md bg-emerald-500 text-white'
                    : 'rounded-bl-md bg-white text-slate-800'
                }`}
              >
                {m.icerik}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            placeholder="Müşteriye mesaj yaz..."
            className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <button
            onClick={send}
            disabled={!input.trim()}
            className="rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-40"
          >
            Gönder
          </button>
        </div>
      </footer>
    </div>
  )
}