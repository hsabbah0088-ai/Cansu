'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const DURUM_LABEL: Record<string, string> = {
  ai: 'AI',
  basvuru: 'Başvuru',
  devir: 'Devir',
  insan: 'İnsan',
}

const DURUM_RENK: Record<string, string> = {
  ai: 'bg-slate-700 text-slate-200',
  basvuru: 'bg-emerald-900/60 text-emerald-300 border border-emerald-700/50',
  devir: 'bg-red-900/60 text-red-300 border border-red-700/50',
  insan: 'bg-blue-900/60 text-blue-300 border border-blue-700/50',
}

const APP_DURUM_LABEL: Record<string, string> = {
  bekliyor: 'Bekliyor',
  arandi: 'Arandı',
  onaylandi: 'Onaylandı',
  reddedildi: 'Reddedildi',
}

export default function AdminPage() {
  const [sifre, setSifre] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [checking, setChecking] = useState(true)
  const [tab, setTab] = useState<'chats' | 'apps'>('chats')
  const [chats, setChats] = useState<any[]>([])
  const [apps, setApps] = useState<any[]>([])
  const [arama, setArama] = useState('')
  const [filtre, setFiltre] = useState('tumu')
  const router = useRouter()

  const loadChats = useCallback(async () => {
    const r = await fetch('/api/admin/chats')
    if (r.ok) {
      const d = await r.json()
      setChats(d.chats ?? [])
    }
  }, [])

  const loadApps = useCallback(async () => {
    const r = await fetch('/api/admin/applications')
    if (r.ok) {
      const d = await r.json()
      setApps(d.applications ?? [])
    }
  }, [])

  useEffect(() => {
    fetch('/api/admin/chats').then(async (r) => {
      if (r.ok) {
        const d = await r.json()
        setChats(d.chats ?? [])
        setLoggedIn(true)
        loadApps()
      }
      setChecking(false)
    })
  }, [loadApps])

  useEffect(() => {
    if (!loggedIn) return
    const t = setInterval(() => {
      loadChats()
      loadApps()
    }, 5000)
    return () => clearInterval(t)
  }, [loggedIn, loadChats, loadApps])

  async function login() {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sifre }),
    })
    if (res.ok) {
      setLoggedIn(true)
      loadChats()
      loadApps()
    } else {
      alert('Şifre yanlış')
    }
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' })
    setLoggedIn(false)
    setChats([])
    setApps([])
  }

  async function appDurum(id: string, durum: string) {
    await fetch('/api/admin/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, durum }),
    })
    loadApps()
  }

  async function deleteChat(id: string) {
    if (!confirm('Bu sohbeti silmek istediğinize emin misiniz?')) return
    const res = await fetch(`/api/admin/chats/${id}`, { method: 'DELETE' })
    if (res.ok) {
      localStorage.removeItem('cansu_chat_id')
      loadChats()
    } else {
      alert('Silinemedi.')
    }
  }

  const stats = {
    toplam: apps.length,
    bekleyen: apps.filter((a) => a.durum === 'bekliyor').length,
    onaylanan: apps.filter((a) => a.durum === 'onaylandi').length,
    bugun: apps.filter((a) => (a.created_at ?? '').slice(0, 10) === new Date().toISOString().slice(0, 10)).length,
  }

  const filteredApps = apps.filter((a) => {
    const metin = `${a.ad_soyad ?? ''} ${a.sehir ?? ''} ${a.telefon ?? ''}`.toLowerCase()
    if (arama && !metin.includes(arama.toLowerCase())) return false
    if (filtre !== 'tumu' && a.durum !== filtre) return false
    return true
  })

  const devirSayisi = chats.filter((c) => c.durum === 'devir').length

  if (checking) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0A0E1A] text-gray-400">
        Yükleniyor...
      </div>
    )
  }

  if (!loggedIn) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0A0E1A] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-[#D4AF37]/20 bg-[#131826] p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#D4AF37] text-2xl font-bold text-[#0A0E1A]">
              G
            </div>
            <h1 className="text-xl font-bold text-white">Admin Girişi</h1>
            <p className="mt-1 text-sm text-gray-400">Gengar yönetim paneli</p>
          </div>
          <input
            type="password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && login()}
            placeholder="Şifre"
            className="mb-3 w-full rounded-xl border border-[#D4AF37]/30 bg-[#0A0E1A] px-4 py-3 text-sm text-gray-100 outline-none focus:border-[#D4AF37]"
          />
          <button
            onClick={login}
            className="w-full rounded-xl bg-[#D4AF37] py-3 text-sm font-bold text-[#0A0E1A] shadow-[0_0_20px_rgba(212,175,55,0.3)] transition hover:brightness-110"
          >
            Giriş Yap
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-gray-100">
      <header className="sticky top-0 z-20 border-b border-[#D4AF37]/20 bg-[#0A0E1A]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37] text-lg font-bold text-[#0A0E1A]">
              G
            </div>
            <div>
              <div className="font-bold text-white">Gengar — Admin</div>
              <div className="text-xs text-gray-400">Yönetim Paneli</div>
            </div>
          </div>
          <button onClick={logout} className="rounded-lg border border-[#D4AF37]/30 px-4 py-2 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/10">
            Çıkış
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6">
        {/* Devir uyarısı */}
        {devirSayisi > 0 && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-900/20 px-4 py-3 text-sm text-red-300">
            ⚠️ {devirSayisi} sohbet devredildi — acil müdahale bekliyor.
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-4 text-center">
            <div className="text-2xl font-bold text-[#D4AF37]">{stats.toplam}</div>
            <div className="mt-1 text-xs text-gray-400">Toplam Başvuru</div>
          </div>
          <div className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-4 text-center">
            <div className="text-2xl font-bold text-amber-400">{stats.bekleyen}</div>
            <div className="mt-1 text-xs text-gray-400">Bekleyen</div>
          </div>
          <div className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-4 text-center">
            <div className="text-2xl font-bold text-emerald-400">{stats.onaylanan}</div>
            <div className="mt-1 text-xs text-gray-400">Onaylanan</div>
          </div>
          <div className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-4 text-center">
            <div className="text-2xl font-bold text-white">{stats.bugun}</div>
            <div className="mt-1 text-xs text-gray-400">Bugünkü</div>
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setTab('chats')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'chats' ? 'bg-[#D4AF37] text-[#0A0E1A]' : 'border border-[#D4AF37]/20 bg-[#131826] text-gray-300'
            }`}
          >
            Sohbetler ({chats.length})
          </button>
          <button
            onClick={() => setTab('apps')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'apps' ? 'bg-[#D4AF37] text-[#0A0E1A]' : 'border border-[#D4AF37]/20 bg-[#131826] text-gray-300'
            }`}
          >
            Başvurular ({apps.length})
          </button>
        </div>

        {tab === 'chats' && (
          <div className="space-y-3">
            {chats.length === 0 && (
              <div className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-8 text-center text-sm text-gray-400">
                Henüz sohbet yok.
              </div>
            )}
            {chats.map((c) => {
              const app = apps.find((a: any) => a.chat_id === c.id)
              return (
                <div
                  key={c.id}
                  onClick={() => router.push(`/admin/chat/${c.id}`)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
                    c.durum === 'devir'
                      ? 'border-red-500/50 bg-red-900/10 hover:border-red-500'
                      : 'border-[#D4AF37]/20 bg-[#131826] hover:border-[#D4AF37]/50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {app?.ad_soyad ?? `Sohbet #${c.id.slice(0, 8)}`}
                    </div>
                    <div className="mt-1 text-xs text-gray-400">
                      {app?.telefon ? `📞 ${app.telefon} — ` : ''}
                      {new Date(c.updated_at ?? c.created_at).toLocaleString('tr-TR')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${DURUM_RENK[c.durum] ?? 'bg-slate-700 text-slate-200'}`}>
                      {DURUM_LABEL[c.durum] ?? c.durum}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteChat(c.id) }}
                      className="rounded-lg border border-red-500/40 px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'apps' && (
          <div>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
              <input
                value={arama}
                onChange={(e) => setArama(e.target.value)}
                placeholder="İsim, şehir veya telefon ara..."
                className="flex-1 rounded-xl border border-[#D4AF37]/30 bg-[#131826] px-4 py-2.5 text-sm text-gray-100 outline-none focus:border-[#D4AF37]"
              />
              <select
                value={filtre}
                onChange={(e) => setFiltre(e.target.value)}
                className="rounded-xl border border-[#D4AF37]/30 bg-[#131826] px-4 py-2.5 text-sm text-gray-100 outline-none focus:border-[#D4AF37]"
              >
                <option value="tumu">Tümü</option>
                <option value="bekliyor">Bekliyor</option>
                <option value="arandi">Arandı</option>
                <option value="onaylandi">Onaylandı</option>
                <option value="reddedildi">Reddedildi</option>
              </select>
            </div>

            <div className="space-y-3">
              {filteredApps.length === 0 && (
                <div className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-8 text-center text-sm text-gray-400">
                  Başvuru bulunamadı.
                </div>
              )}
              {filteredApps.map((a) => (
                <div key={a.id} className="rounded-xl border border-[#D4AF37]/20 bg-[#131826] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">{a.ad_soyad ?? '—'}</div>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-400">
                        <span>Yaş: {a.yas ?? '—'}</span>
                        <span>•</span>
                        <span>Şehir: {a.sehir ?? '—'}</span>
                        {a.telefon && (
                          <>
                            <span>•</span>
                            <a href={`tel:${a.telefon}`} className="text-[#D4AF37] hover:underline">
                              📞 {a.telefon}
                            </a>
                          </>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-gray-400">
                        Bankalar: {Array.isArray(a.bankalar) ? a.bankalar.join(', ') : '—'}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {['bekliyor', 'arandi', 'onaylandi', 'reddedildi'].map((d) => (
                        <button
                          key={d}
                          onClick={() => appDurum(a.id, d)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            a.durum === d
                              ? 'bg-[#D4AF37] text-[#0A0E1A]'
                              : 'border border-[#D4AF37]/30 text-gray-300 hover:bg-[#D4AF37]/10'
                          }`}
                        >
                          {APP_DURUM_LABEL[d]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] text-gray-500">
                    {new Date(a.created_at).toLocaleString('tr-TR')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
