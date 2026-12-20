import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { adminMi } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { id } = await params
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('chat_id', id)
    .order('created_at', { ascending: true })
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })
  return NextResponse.json({ messages: data ?? [] })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { id } = await params
  const { durum } = await req.json()
  const { error } = await supabaseAdmin
    .from('chats')
    .update({ durum, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { id } = await params
  const { mesaj } = await req.json()
  if (!mesaj) return NextResponse.json({ hata: 'bos' }, { status: 400 })

  const { error } = await supabaseAdmin
    .from('messages')
    .insert({ chat_id: id, rol: 'assistant', icerik: mesaj })
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })

  await supabaseAdmin
    .from('chats')
    .update({ durum: 'insan', updated_at: new Date().toISOString() })
    .eq('id', id)

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { id } = await params
  const { error } = await supabaseAdmin.from('chats').delete().eq('id', id)
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
