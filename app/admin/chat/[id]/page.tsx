'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'

type Msg = { id: string; rol: string; icerik: string; created_at: string }

function ChatDetailInner() {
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
    <div className="flex h-screen flex-col bg-[#0A0E1A] text-gray-100">
      <header className="flex items-center gap-3 border-b border-[#D4AF37]/20 bg-[#131826] px-4 py-3">
        <button onClick={() => router.push('/admin')} className="text-[#D4AF37] hover:underline">
          ← Geri
        </button>
        <div className="font-semibold text-white">Sohbet #{id.slice(0, 8)}</div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          {loading && <div className="text-center text-sm text-gray-400">Yükleniyor...</div>}
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                  m.rol === 'user'
                    ? 'rounded-br-md bg-[#D4AF37] text-[#0A0E1A] font-medium'
                    : m.rol === 'admin'
                    ? 'rounded-bl-md bg-blue-900/60 border border-blue-700/50 text-blue-100'
                    : 'rounded-bl-md border border-[#D4AF37]/20 bg-[#131826] text-gray-100'
                }`}
              >
                <div className="mb-1 text-[10px] font-semibold text-[#D4AF37]">
                  {m.rol === 'user' ? 'Müşteri' : m.rol === 'admin' ? 'Yetkili' : 'Cansu'}
                </div>
                {m.rol === 'user' ? (
                  m.icerik
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{m.icerik}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="border-t border-[#D4AF37]/20 bg-[#0A0E1A] px-4 py-3">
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
            className="flex-1 rounded-full border border-[#D4AF37]/30 bg-[#131826] px-4 py-2.5 text-sm text-gray-100 outline-none placeholder:text-gray-500 focus:border-[#D4AF37]"
          />
          <button
            onClick={send}
            disabled={!input.trim()}
            className="rounded-full bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#0A0E1A] shadow-[0_0_20px_rgba(212,175,55,0.3)] transition hover:brightness-110 disabled:opacity-40"
          >
            Gönder
          </button>
        </div>
      </footer>
    </div>
  )
}

export default function AdminChatDetail() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#0A0E1A] text-gray-400">Yükleniyor...</div>}>
      <ChatDetailInner />
    </Suspense>
  )
}
