import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const { data } = await supabaseAdmin
      .from('applications')
      .select('ad_soyad, sehir, bankalar')
      .order('created_at', { ascending: false })
      .limit(8)

    if (!data || data.length === 0) return NextResponse.json({ recent: [] })

    const recent = data.map((a: any) => {
      const isim = anonimAd(a.ad_soyad ?? '')
      const hesap = Array.isArray(a.bankalar) ? a.bankalar.length : 0
      const tutar = (hesap * 40000).toLocaleString('tr-TR') + ' TL'
      return { isim, sehir: a.sehir ?? '—', hesap, tutar }
    })

    return NextResponse.json({ recent })
  } catch {
    return NextResponse.json({ recent: [] })
  }
}

function anonimAd(ad: string): string {
  const parts = ad.trim().split(/\s+/)
  return parts.map((p) => (p.length > 0 ? p[0].toUpperCase() + '***' : '')).join(' ')
}
