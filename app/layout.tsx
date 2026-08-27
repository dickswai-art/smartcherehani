import type { Metadata } from 'next'
import { AgentationGuard } from '@/components/AgentationGuard'
import { HappySeedsWatermark } from '@/components/HappySeedsWatermark'
import './globals.css'

export const metadata: Metadata = {
  title: 'SmartCherehani — Simamia Oda za Ushonaji',
  description: 'Rahisisha kazi, hifadhi vipimo. App bora ya mshonaji wa kisasa.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sw">
      <body>
        {children}
        <HappySeedsWatermark />
        <AgentationGuard />
      </body>
    </html>
  )
}
