import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { sifre } = await req.json()
  if (sifre !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set('cansu_admin', 'ok', {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
  return res
}