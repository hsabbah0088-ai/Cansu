import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { adminMi } from '@/lib/auth'

export async function GET(req: NextRequest) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { data, error } = await supabaseAdmin
    .from('applications')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })
  return NextResponse.json({ applications: data ?? [] })
}

export async function PATCH(req: NextRequest) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { id, durum } = await req.json()
  const { error } = await supabaseAdmin
    .from('applications')
    .update({ durum })
    .eq('id', id)
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}