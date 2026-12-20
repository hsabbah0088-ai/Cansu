import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { askAI } from '@/lib/openrouter'
import { parseReply, GREETING } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const mesaj: string = (body.mesaj ?? '').toString().trim()
    let chatId: string | undefined = body.chatId
    if (!mesaj) return NextResponse.json({ hata: 'bos mesaj' }, { status: 400 })

    // chatId var ama DB'de yoksa sıfırla (silinmiş sohbet)
    if (chatId) {
      const { data: mevcut } = await supabaseAdmin
        .from('chats')
        .select('id')
        .eq('id', chatId)
        .single()
      if (!mevcut) chatId = undefined
    }

    if (!chatId) {
      const { data: chat, error } = await supabaseAdmin
        .from('chats')
        .insert({ durum: 'ai' })
        .select()
        .single()
      if (error) throw error
      chatId = chat.id
      await supabaseAdmin
        .from('messages')
        .insert({ chat_id: chatId, rol: 'assistant', icerik: GREETING })
    }

    const { data: chatRow } = await supabaseAdmin
      .from('chats')
      .select('durum')
      .eq('id', chatId)
      .single()

    await supabaseAdmin
      .from('messages')
      .insert({ chat_id: chatId, rol: 'user', icerik: mesaj })

    if (chatRow?.durum === 'insan') {
      return NextResponse.json({ chatId, cevap: '', durum: 'insan' })
    }

    const { data: gecmis } = await supabaseAdmin
      .from('messages')
      .select('rol, icerik')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true })

    const history = (gecmis ?? []).map((m: any) => ({
      rol: m.rol === 'assistant' ? 'assistant' : 'user',
      icerik: m.icerik,
    }))

    const raw = await askAI(history as any)
    const { text, application, handoff } = parseReply(raw)
    const cevap = text || '...'

    await supabaseAdmin
      .from('messages')
      .insert({ chat_id: chatId, rol: 'assistant', icerik: cevap })

    if (application) {
      await supabaseAdmin.from('applications').insert({
        chat_id: chatId,
        ad_soyad: application.ad_soyad ?? null,
        yas: application.yas ?? null,
        sehir: application.sehir ?? null,
        telefon: application.telefon ?? null,
        bankalar: application.bankalar ?? [],
        durum: 'bekliyor',
      })
      await supabaseAdmin
        .from('chats')
        .update({ durum: 'basvuru', updated_at: new Date().toISOString() })
        .eq('id', chatId)
    }

    if (handoff) {
      await supabaseAdmin
        .from('chats')
        .update({ durum: 'devir', updated_at: new Date().toISOString() })
        .eq('id', chatId)
    }

    return NextResponse.json({
      chatId,
      cevap,
      durum: application ? 'basvuru' : handoff ? 'devir' : 'ai',
    })
  } catch (e: any) {
    return NextResponse.json({ hata: e?.message ?? 'hata' }, { status: 500 })
  }
}
