import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const chatId = req.nextUrl.searchParams.get('chatId')
  if (!chatId) return NextResponse.json({ messages: [] })

  const { data } = await supabaseAdmin
    .from('messages')
    .select('rol, icerik')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true })

  return NextResponse.json({ messages: data ?? [] })
}
