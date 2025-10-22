import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Speaker Cleaner - Water & Dust Remover',
  description: 'Remove water and dust from your phone speaker using advanced sound waves and vibrations',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
