'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang } from './i18n'

// ── Device ID helper (stable per browser) ───────────────────────
export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'server'
  let id = localStorage.getItem('sc-device-id')
  if (!id) {
    id = 'DEV-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
    localStorage.setItem('sc-device-id', id)
  }
  return id
}

// ── Subscription state ──────────────────────────────────────────
export type SubStatus = 'trial' | 'active' | 'expired'

interface SubStore {
  trialStartDate: string | null
  subStatus: SubStatus
  subExpiryDate: string | null
  activatedByCode: string | null   // which code was used
  initTrial: () => void
  activateWithCode: (code: string, deviceId: string) => Promise<{ ok: boolean; error?: string }>
  getTrialDaysLeft: () => number
  isLocked: () => boolean
}

export const useSubStore = create<SubStore>()(
  persist(
    (set, get) => ({
      trialStartDate: null,
      subStatus: 'trial',
      subExpiryDate: null,
      activatedByCode: null,

      initTrial: () => {
        if (!get().trialStartDate) {
          set({ trialStartDate: new Date().toISOString(), subStatus: 'trial' })
        }
      },

      activateWithCode: async (code: string, deviceId: string) => {
        try {
          const res = await fetch('/api/codes/activate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: code.trim().toUpperCase(), deviceId }),
          })
          const data = await res.json()

          if (!res.ok) {
            const msgs: Record<string, string> = {
              invalid_code: 'Kodi si sahihi. Angalia tena.',
              already_used: 'Kodi hii imetumika tayari.',
              code_expired: 'Kodi hii imeisha muda (siku 7). Wasiliana na SmartCherehani.',
              missing_fields: 'Kodi haikusomwa. Jaribu tena.',
            }
            return { ok: false, error: msgs[data.error] || 'Hitilafu. Jaribu tena.' }
          }

          // Success — activate 30 days
          const expiry = new Date()
          expiry.setDate(expiry.getDate() + 30)
          set({
            subStatus: 'active',
            subExpiryDate: expiry.toISOString(),
            activatedByCode: code.trim().toUpperCase(),
          })
          return { ok: true }
        } catch {
          return { ok: false, error: 'Hakuna intaneti. Jaribu tena.' }
        }
      },

      getTrialDaysLeft: () => {
        const { trialStartDate, subStatus, subExpiryDate } = get()
        if (subStatus === 'active' && subExpiryDate) {
          return Math.max(0, Math.ceil((new Date(subExpiryDate).getTime() - Date.now()) / 86400000))
        }
        if (!trialStartDate) return 30
        const daysSince = Math.floor((Date.now() - new Date(trialStartDate).getTime()) / 86400000)
        return Math.max(0, 30 - daysSince)
      },

      isLocked: () => {
        const { subStatus, subExpiryDate } = get()
        const daysLeft = get().getTrialDaysLeft()
        if (subStatus === 'active' && subExpiryDate) {
          return new Date(subExpiryDate).getTime() < Date.now()
        }
        if (subStatus === 'trial') return daysLeft <= 0
        return true
      },
    }),
    { name: 'smartcherehani-sub-v1' }
  )
)

// ── App / lang store ────────────────────────────────────────────
interface AppStore {
  lang: Lang
  setLang: (l: Lang) => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({ lang: 'sw', setLang: (lang) => set({ lang }) }),
    { name: 'smartcherehani-v1' }
  )
)
