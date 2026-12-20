import { NextRequest } from 'next/server'

export function adminMi(req: NextRequest) {
  return req.cookies.get('cansu_admin')?.value === 'ok'
}