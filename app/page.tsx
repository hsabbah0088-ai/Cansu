'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import { GREETING } from '@/lib/ai'

type Msg = { rol: 'user' | 'assistant' | 'admin'; icerik: string }
type Stats = { total: number; today: number; approved: number; paid: number }
type Recent = { isim: string; sehir: string; hesap: number; tutar: string }

const HIZLI_SORULAR = [
  'Nasıl güveneyim?',
  'Ne işte kullanılacak?',
  'Günlük kazanç ne kadar?',
  'Yeriniz nerede?',
  'Ön ödeme var mı?',
]

const GUVEN_KARTLARI = [
  { baslik: 'Yasal İşlem', aciklama: "Tüm işlemler Türkiye'de, bankanız üzerinden, TL ile yapılır." },
  { baslik: 'Ön Ödeme Yok', aciklama: 'Sizden hiçbir ücret veya ön ödeme istemiyoruz.' },
  { baslik: 'Yüz Yüze Ofis', aciklama: "İstanbul'daki ofisimizde birlikte, canlı görerek yapıyoruz." },
  { baslik: 'Kesinti Yok', aciklama: 'Hesap başı 40.000 TL net. Komisyon, kesinti yok.' },
]

const ADIMLAR = [
  "Cansu'ya yazın, bilgilerinizi verin.",
  'Yetkili arkadaşımız sizi arar, gün ayarlanır.',
  "Sabah 08:00'de ofiste olun, işlem başlar.",
  "Akşam 17:00'de ödemeniz nakit teslim edilir.",
]

const DONGU = [
  { saat: '08:00', baslik: 'Ofiste Buluşma', aciklama: 'Sabah erkenden ofiste olursunuz, işlem başlar.' },
  { saat: '10:00', baslik: 'İşlem Başlıyor', aciklama: 'Hesaplarınız üzerinden işlemler başlar, siz yanımızdasınız.' },
  { saat: '14:00', baslik: 'İşlemler Devam', aciklama: 'Tüm süreç boyunca ofiste bekleyebilir, canlı takip edebilirsiniz.' },
  { saat: '17:00', baslik: 'Ödeme Zamanı', aciklama: 'Gün sonunda ödemeniz nakit olarak teslim edilir.' },
]

const ORNEK_RECENT: Recent[] = [
  { isim: 'A*** Y***', sehir: 'İstanbul', hesap: 4, tutar: '160.000 TL' },
  { isim: 'M*** K***', sehir: 'Ankara', hesap: 5, tutar: '200.000 TL' },
  { isim: 'S*** D***', sehir: 'İzmir', hesap: 6, tutar: '240.000 TL' },
  { isim: 'H*** T***', sehir: 'Bursa', hesap: 7, tutar: '280.000 TL' },
  { isim: 'E*** A***', sehir: 'Antalya', hesap: 8, tutar: '320.000 TL' },
  { isim: 'K*** B***', sehir: 'Konya', hesap: 9, tutar: '360.000 TL' },
  { isim: 'R*** C***', sehir: 'Adana', hesap: 10, tutar: '400.000 TL' },
  { isim: 'T*** U***', sehir: 'Gaziantep', hesap: 12, tutar: '480.000 TL' },
  { isim: 'B*** S***', sehir: 'Kayseri', hesap: 4, tutar: '160.000 TL' },
  { isim: 'D*** N***', sehir: 'Samsun', hesap: 5, tutar: '200.000 TL' },
  { isim: 'F*** G***', sehir: 'Trabzon', hesap: 6, tutar: '240.000 TL' },
  { isim: 'N*** P***', sehir: 'Van', hesap: 7, tutar: '280.000 TL' },
  { isim: 'O*** L***', sehir: 'Mersin', hesap: 8, tutar: '320.000 TL' },
  { isim: 'P*** R***', sehir: 'Diyarbakır', hesap: 9, tutar: '360.000 TL' },
  { isim: 'U*** E***', sehir: 'Erzurum', hesap: 10, tutar: '400.000 TL' },
  { isim: 'Z*** K***', sehir: 'Malatya', hesap: 12, tutar: '480.000 TL' },
]

function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const step = Math.max(1, Math.floor(value / 30))
    const timer = setInterval(() => {
      start += step
      if (start >= value) {
        setDisplay(value)
        clearInterval(timer)
      } else {
        setDisplay(start)
      }
    }, 30)
    return () => clearInterval(timer)
  }, [value])
  return <span>{display.toLocaleString('tr-TR')}</span>
}

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([{ rol: 'assistant', icerik: GREETING }])
  const [input, setInput] = useState('')
  const [chatId, setChatId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<Stats>({ total: 1240, today: 18, approved: 86, paid: 13760000 })
  const [recent, setRecent] = useState<Recent[]>(ORNEK_RECENT)
  const [toast, setToast] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const loadedRef = useRef(false)
  const lastCountRef = useRef(0)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats')
      if (res.ok) {
        const d = await res.json()
        setStats(d)
      }
    } catch {}
  }, [])

  const loadRecent = useCallback(async () => {
    try {
      const res = await fetch('/api/recent')
      if (res.ok) {
        const d = await res.json()
        if (Array.isArray(d.recent) && d.recent.length > 0) setRecent(d.recent)
      }
    } catch {}
  }, [])

  useEffect(() => {
    loadStats()
    loadRecent()
    const t = setInterval(() => {
      loadStats()
      loadRecent()
    }, 5000)
    return () => clearInterval(t)
  }, [loadStats, loadRecent])

  useEffect(() => {
    const isimler = ['Mehmet K.', 'Ayşe D.', 'Hasan T.', 'Fatma Y.', 'Ali V.', 'Zeynep A.']
    const sehirler = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya']
    const t = setInterval(() => {
      const isim = isimler[Math.floor(Math.random() * isimler.length)]
      const sehir = sehirler[Math.floor(Math.random() * sehirler.length)]
      setToast(`🔔 ${isim} az önce başvurdu — ${sehir}`)
      setTimeout(() => setToast(null), 4000)
    }, 12000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (loadedRef.current) return
    loadedRef.current = true
    const saved = localStorage.getItem('cansu_chat_id')
    if (saved) {
      setChatId(saved)
      fetch(`/api/chat/history?chatId=${saved}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.messages) && d.messages.length > 0) {
            lastCountRef.current = d.messages.length
            setMessages(d.messages.map((m: any) => ({ rol: m.rol, icerik: m.icerik })))
          }
        })
        .catch(() => {})
    }
  }, [])

  // Yeni mesajları 3 saniyede bir çek (admin mesajı da düşsün)
  useEffect(() => {
    if (!chatId) return
    const poll = async () => {
      try {
        const res = await fetch(`/api/chat/history?chatId=${chatId}`, { cache: 'no-store' })
        if (!res.ok) return
        const d = await res.json()
        if (Array.isArray(d.messages) && d.messages.length !== lastCountRef.current) {
          lastCountRef.current = d.messages.length
          setMessages(d.messages.map((m: any) => ({ rol: m.rol, icerik: m.icerik })))
        }
      } catch {}
    }
    const t = setInterval(poll, 3000)
    return () => clearInterval(t)
  }, [chatId])

  async function sendText(text: string) {
    const t = text.trim()
    if (!t || loading) return
    setInput('')
    setMessages((m) => [...m, { rol: 'user', icerik: t }])
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mesaj: t, chatId }),
      })
      const data = await res.json()
      if (data.chatId) {
        setChatId(data.chatId)
        localStorage.setItem('cansu_chat_id', data.chatId)
      }
      if (data.cevap) {
        setMessages((m) => [...m, { rol: 'assistant', icerik: data.cevap }])
      }
      if (data.durum === 'devir') {
        setMessages((m) => [...m, { rol: 'assistant', icerik: '🔔 Bir uzmanımız sohbete bağlanıyor, lütfen bekleyin...' }])
      }
    } catch {
      setMessages((m) => [
        ...m,
        { rol: 'assistant', icerik: 'Bağlantı hatası oluştu, lütfen tekrar deneyin.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  function send() {
    sendText(input)
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#0A0E1A] text-gray-100">
      <header className="shrink-0 border-b border-[#D4AF37]/20 bg-[#0A0E1A]">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4AF37] text-sm font-bold text-[#0A0E1A]">
            C
          </div>
          <div>
            <div className="text-sm font-bold text-white">Cansu</div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Çevrimiçi — Finans Danışmanı
            </div>
          </div>
        </div>
        <div className="border-t border-[#D4AF37]/10">
          <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 px-3 py-1 text-[10px] text-gray-400">
            <span>🔒 SSL Korumalı</span>
            <span>✅ Yasal Danışmanlık</span>
            <span>📞 7/24 Destek</span>
          </div>
        </div>
      </header>

      <section className="shrink-0 border-b border-[#D4AF37]/10 bg-[#131826]">
        <div className="mx-auto grid max-w-3xl grid-cols-4 gap-1 px-2 py-2">
          <div className="rounded-lg border border-[#D4AF37]/20 bg-[#0A0E1A] p-1.5 text-center">
            <div className="text-sm font-bold text-[#D4AF37]"><CountUp value={stats.total} /></div>
            <div className="text-[9px] text-gray-400">Toplam</div>
          </div>
          <div className="rounded-lg border border-[#D4AF37]/20 bg-[#0A0E1A] p-1.5 text-center">
            <div className="text-sm font-bold text-[#D4AF37]"><CountUp value={stats.today} /></div>
            <div className="text-[9px] text-gray-400">Bugün</div>
          </div>
          <div className="rounded-lg border border-[#D4AF37]/20 bg-[#0A0E1A] p-1.5 text-center">
            <div className="text-sm font-bold text-[#D4AF37]"><CountUp value={stats.approved} /></div>
            <div className="text-[9px] text-gray-400">Onaylı</div>
          </div>
          <div className="rounded-lg border border-[#D4AF37]/20 bg-[#0A0E1A] p-1.5 text-center">
            <div className="text-sm font-bold text-[#D4AF37]"><CountUp value={stats.paid} /></div>
            <div className="text-[9px] text-gray-400">Ödenen</div>
          </div>
        </div>
        <div className="overflow-hidden border-t border-[#D4AF37]/10 py-1">
          <div className="flex gap-4 whitespace-nowrap text-[10px] text-gray-400" style={{ animation: 'marquee 30s linear infinite' }}>
            {[...recent, ...recent].map((r, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                <span className="text-[#D4AF37]">●</span> {r.isim} — {r.sehir} — {r.hesap} hesap — {r.tutar}
              </span>
            ))}
          </div>
        </div>
      </section>

      <main className="flex-1 overflow-y-auto px-3 py-3">
        <div className="mx-auto flex max-w-3xl flex-col gap-2">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.rol !== 'user' && (
                <div className="mr-1.5 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-xs font-bold text-[#0A0E1A]">
                  {m.rol === 'admin' ? 'Y' : 'C'}
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-relaxed ${
                  m.rol === 'user'
                    ? 'rounded-br-md bg-[#D4AF37] text-[#0A0E1A] font-medium'
                    : m.rol === 'admin'
                    ? 'rounded-bl-md bg-blue-900/60 border border-blue-700/50 text-blue-100'
                    : 'rounded-bl-md border border-[#D4AF37]/20 bg-[#131826] text-gray-100'
                }`}
              >
                {m.rol === 'user' ? (
                  m.icerik
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none text-[13px]">
                    <ReactMarkdown>{m.icerik}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="mr-1.5 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-xs font-bold text-[#0A0E1A]">
                C
              </div>
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#D4AF37]/20 bg-[#131826] px-3 py-2">
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D4AF37] [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D4AF37] [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D4AF37]" />
                </span>
                <span className="text-[10px] text-gray-400">Cansu yazıyor...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      <div className="shrink-0 border-t border-[#D4AF37]/20 bg-[#0A0E1A] px-3 py-2">
        <div className="mx-auto max-w-3xl">
          <div className="mb-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
            {HIZLI_SORULAR.map((s) => (
              <button
                key={s}
                onClick={() => sendText(s)}
                disabled={loading}
                className="shrink-0 rounded-full border border-[#D4AF37]/40 bg-[#131826] px-2.5 py-1 text-[10px] font-medium text-[#D4AF37] disabled:opacity-40"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              placeholder="Mesajınızı yazın..."
              className="flex-1 rounded-full border border-[#D4AF37]/30 bg-[#131826] px-3 py-2 text-[13px] text-gray-100 outline-none placeholder:text-gray-500 focus:border-[#D4AF37]"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="min-h-[40px] rounded-full bg-[#D4AF37] px-4 text-xs font-bold text-[#0A0E1A] shadow-[0_0_12px_rgba(212,175,55,0.3)] disabled:opacity-40"
            >
              Gönder
            </button>
          </div>
        </div>
      </div>

      <section className="hidden flex-col overflow-y-auto border-t border-[#D4AF37]/10 bg-[#131826] px-3 py-4 md:flex">
        <div className="mx-auto w-full max-w-3xl">
          <h2 className="mb-3 text-center text-lg font-bold text-white">Neden Güvenebilirsiniz?</h2>
          <div className="grid grid-cols-2 gap-2">
            {GUVEN_KARTLARI.map((g) => (
              <div key={g.baslik} className="rounded-xl border border-[#D4AF37]/20 bg-[#0A0E1A] p-3">
                <div className="text-xs font-bold text-[#D4AF37]">{g.baslik}</div>
                <div className="mt-0.5 text-[10px] text-gray-400">{g.aciklama}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hidden border-t border-[#D4AF37]/10 bg-[#131826] px-3 py-4 md:block">
        <div className="mx-auto w-full max-w-3xl">
          <h2 className="mb-3 text-center text-lg font-bold text-white">Günlük İşlem Döngüsü</h2>
          <div className="space-y-2">
            {DONGU.map((d, i) => (
              <div key={i} className="flex gap-2 rounded-lg border border-[#D4AF37]/20 bg-[#0A0E1A] p-2.5">
                <div className="flex h-8 w-12 shrink-0 items-center justify-center rounded bg-[#D4AF37] text-[10px] font-bold text-[#0A0E1A]">
                  {d.saat}
                </div>
                <div>
                  <div className="text-[11px] font-bold text-white">{d.baslik}</div>
                  <div className="text-[10px] text-gray-400">{d.aciklama}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hidden border-t border-[#D4AF37]/10 bg-[#131826] px-3 py-4 md:block">
        <div className="mx-auto w-full max-w-3xl">
          <h2 className="mb-3 text-center text-lg font-bold text-white">Nasıl Çalışır?</h2>
          <ol className="space-y-1.5">
            {ADIMLAR.map((s, i) => (
              <li key={i} className="flex items-center gap-2 rounded-lg border border-[#D4AF37]/20 bg-[#0A0E1A] p-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-[10px] font-bold text-[#0A0E1A]">
                  {i + 1}
                </span>
                <span className="text-[11px] text-gray-200">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="shrink-0 bg-[#0A0E1A] px-3 py-3 text-center text-[10px] text-gray-500">
        <div className="mx-auto max-w-3xl space-y-1">
          <div className="flex flex-wrap justify-center gap-2">
            <span>İstanbul Beylikdüzü Ofis</span>
            <span>•</span>
            <span>Gizlilik Politikası</span>
            <span>•</span>
            <span>KVKK Aydınlatma Metni</span>
          </div>
          <div>© 2026 Cansu — Finans Danışmanı.</div>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-20 right-3 z-50 rounded-lg border border-[#D4AF37]/40 bg-[#131826] px-3 py-1.5 text-[10px] text-[#D4AF37] shadow-lg">
          {toast}
        </div>
      )}

      <style jsx global>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
