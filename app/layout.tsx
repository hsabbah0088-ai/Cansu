import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cansu — Finans Danışmanı',
  description: 'Cansu ile hemen sohbete başlayın',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="bg-slate-100 antialiased">{children}</body>
    </html>
  )
}