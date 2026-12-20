import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { adminMi } from '@/lib/auth'

export async function GET(req: NextRequest) {
  if (!adminMi(req)) return NextResponse.json({ hata: 'yetkisiz' }, { status: 401 })
  const { data, error } = await supabaseAdmin
    .from('chats')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) return NextResponse.json({ hata: error.message }, { status: 500 })
  return NextResponse.json({ chats: data ?? [] })
}