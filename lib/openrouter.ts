import { SYSTEM_PROMPT } from './ai'

export type ChatMsg = { rol: 'user' | 'assistant'; icerik: string }

export async function askAI(history: ChatMsg[]): Promise<string> {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map((m) => ({
      role: m.rol === 'assistant' ? 'assistant' : 'user',
      content: m.icerik,
    })),
  ]

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'anthropic/claude-sonnet-4.5',
      messages,
      temperature: 0.7,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error('OpenRouter hata: ' + err)
  }

  const data = await res.json()
  return data?.choices?.[0]?.message?.content ?? ''
}
