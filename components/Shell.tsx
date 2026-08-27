'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useAppStore, useSubStore, getDeviceId } from '@/lib/store'
import { t } from '@/lib/i18n'
import { ClipboardList, PlusCircle, CalendarDays, Lock, CheckCircle2, Loader2 } from 'lucide-react'

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { lang, setLang } = useAppStore()
  const tx = t[lang]
  const { initTrial, getTrialDaysLeft, isLocked, subStatus, activateWithCode } = useSubStore()

  useEffect(() => { initTrial() }, [initTrial])

  const daysLeft = getTrialDaysLeft()
  const locked = isLocked()
  const isTrial = subStatus === 'trial'
  const showWarning = isTrial && daysLeft <= 5 && daysLeft > 0

  // Code entry state
  const [codeInput, setCodeInput] = useState('')
  const [codeError, setCodeError] = useState('')
  const [codeLoading, setCodeLoading] = useState(false)
  const [codeSuccess, setCodeSuccess] = useState(false)

  const handleActivate = async () => {
    if (!codeInput.trim()) return
    setCodeLoading(true)
    setCodeError('')
    const deviceId = getDeviceId()
    const result = await activateWithCode(codeInput, deviceId)
    setCodeLoading(false)
    if (result.ok) {
      setCodeSuccess(true)
      setTimeout(() => router.push('/'), 1500)
    } else {
      setCodeError(result.error || 'Hitilafu isiyojulikana.')
    }
  }

  const tabs = [
    { href: '/', icon: ClipboardList, label: tx.nav.orders },
    { href: '/new', icon: PlusCircle, label: tx.nav.newOrder },
    { href: '/calendar', icon: CalendarDays, label: tx.nav.calendar },
  ]

  const sw = lang === 'sw'
  const MPESA = '0764 515 147'
  const AMOUNT = '1,230'

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>

      {/* ── TOP HEADER ── */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-4 h-14"
        style={{
          background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)',
          boxShadow: '0 2px 12px rgba(0,43,91,0.25)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-white flex items-center justify-center" style={{ padding: '2px' }}>
            <Image src="/logo.png" alt="SmartCherehani" width={28} height={28} className="object-contain" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-sm tracking-tight" style={{ color: '#FFFFFF' }}>Smart</span>
            <span className="font-semibold text-sm tracking-tight" style={{ color: '#D4AF37' }}>Cherehani</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!locked && (
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: showWarning ? '#FFF3CD' : 'rgba(212,175,55,0.25)',
                color: showWarning ? '#856404' : '#D4AF37',
                border: `1px solid ${showWarning ? '#FFD351' : 'rgba(212,175,55,0.4)'}`,
              }}
            >
              {isTrial
                ? (sw ? `Jaribio: siku ${daysLeft}` : `Trial: ${daysLeft}d`)
                : (sw ? `Hai: siku ${daysLeft}` : `Active: ${daysLeft}d`)}
            </span>
          )}
          <button
            onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
            className="text-[11px] font-bold px-2.5 py-1 rounded-full"
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.25)',
            }}
          >
            <span translate="no">{tx.lang}</span>
          </button>
        </div>
      </header>

      {/* Warning banner */}
      {showWarning && !locked && (
        <div
          className="flex items-center justify-between gap-3 px-4 py-2.5"
          style={{ background: '#FFF3CD', borderBottom: '2px solid #C9A227' }}
        >
          <p className="text-xs font-medium flex-1" style={{ color: '#856404' }}>
            {sw
              ? `⚠️ Jaribio linaisha siku ${daysLeft}! Lipa TZS 1,230 kuendelea.`
              : `⚠️ Trial ends in ${daysLeft} day${daysLeft === 1 ? '' : 's'}! Pay TZS 1,230 to continue.`}
          </p>
        </div>
      )}

      {/* ── LOCKED SCREEN ── */}
      {locked ? (
        <div className="flex-1 flex flex-col items-center justify-center px-5 pb-8 sc-pattern-bg">

          {codeSuccess ? (
            /* Success animation */
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ background: 'var(--green-bg)' }}>
                <CheckCircle2 size={44} style={{ color: 'var(--green)' }} />
              </div>
              <p className="text-xl font-bold" style={{ color: 'var(--navy)' }}>
                {sw ? 'Imefunguliwa! 🎉' : 'Activated! 🎉'}
              </p>
              <p className="text-sm" style={{ color: 'var(--ink2)' }}>
                {sw ? 'Karibu SmartCherehani kwa mwezi mzima.' : 'Welcome to SmartCherehani for a full month.'}
              </p>
            </div>
          ) : (
            <>
              {/* Lock icon */}
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 sc-navy-card"
                style={{ boxShadow: '0 8px 24px rgba(0,43,91,0.3)' }}
              >
                <Lock size={36} style={{ color: '#D4AF37' }} />
              </div>

              <h2 className="text-xl font-extrabold mb-1 text-center" style={{ color: 'var(--navy)' }}>
                {sw ? 'Muda wa Jaribio Umeisha' : 'Trial Period Ended'}
              </h2>
              <p className="text-sm mb-5 text-center leading-relaxed" style={{ color: 'var(--ink2)', maxWidth: 300 }}>
                {sw
                  ? 'Endelea kutumia SmartCherehani kwa kulipia kila mwezi.'
                  : 'Continue using SmartCherehani with a monthly payment.'}
              </p>

              {/* M-Pesa payment card */}
              <div
                className="w-full max-w-sm rounded-2xl mb-5 overflow-hidden"
                style={{ boxShadow: '0 4px 20px rgba(0,43,91,0.12)', border: '1px solid var(--gold-border)' }}
              >
                {/* Card header */}
                <div className="px-4 py-3 sc-navy-card">
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#D4AF37' }}>
                    {sw ? 'Hatua ya Kulipa' : 'Payment Instructions'}
                  </p>
                </div>

                <div className="bg-white px-4 py-4 space-y-3">
                  {/* Steps */}
                  {[
                    sw ? '1. Tuma M-Pesa kwa namba hapa chini' : '1. Send M-Pesa to the number below',
                    sw ? '2. Andika "SmartCherehani" kwenye sababu' : '2. Write "SmartCherehani" as the reason',
                    sw ? '3. Tunawasiliana nawe kwa SMS na kodi yako' : '3. We\'ll SMS you your activation code',
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                        style={{ background: 'var(--navy-light)', color: 'var(--navy)' }}
                      >
                        {i + 1}
                      </div>
                      <p className="text-sm leading-snug" style={{ color: 'var(--ink)' }}>{step}</p>
                    </div>
                  ))}

                  {/* M-Pesa number */}
                  <div
                    className="rounded-xl px-4 py-3 flex items-center justify-between"
                    style={{ background: 'var(--navy-light)', border: '1px solid var(--border)' }}
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: 'var(--ink2)' }}>
                        M-Pesa
                      </p>
                      <p className="text-2xl font-black tracking-wider" style={{ color: 'var(--navy)' }} translate="no">
                        {MPESA}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: 'var(--ink2)' }}>
                        {sw ? 'Kiasi' : 'Amount'}
                      </p>
                      <p className="text-xl font-black" style={{ color: 'var(--gold)' }} translate="no">
                        TZS {AMOUNT}
                      </p>
                    </div>
                  </div>

                  {/* Features list */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {(sw
                      ? ['✓ Oda bila kikomo','✓ Vipimo vya wateja','✓ Picha za vitambaa','✓ Kalenda & miadi']
                      : ['✓ Unlimited orders','✓ Customer measurements','✓ Fabric photos','✓ Calendar & deadlines']
                    ).map(f => (
                      <p key={f} className="text-xs font-medium" style={{ color: 'var(--navy)' }}>{f}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Code entry */}
              <div
                className="w-full max-w-sm rounded-2xl p-4"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 2px 12px rgba(0,43,91,0.06)' }}
              >
                <p className="text-sm font-bold mb-3" style={{ color: 'var(--navy)' }}>
                  {sw ? '🔑 Una kodi? Ingiza hapa:' : '🔑 Have a code? Enter it here:'}
                </p>
                <input
                  type="text"
                  placeholder="SC-XXXX-XXXX"
                  value={codeInput}
                  onChange={(e) => { setCodeInput(e.target.value.toUpperCase()); setCodeError('') }}
                  className="w-full px-4 py-3 rounded-xl text-center text-lg font-black tracking-widest mb-3"
                  style={{
                    background: 'var(--bg)',
                    border: `2px solid ${codeError ? 'var(--red)' : codeInput ? 'var(--navy)' : 'var(--border)'}`,
                    color: 'var(--navy)',
                    letterSpacing: '0.15em',
                  }}
                  translate="no"
                  maxLength={12}
                  autoCapitalize="characters"
                />
                {codeError && (
                  <p className="text-xs mb-3 text-center font-semibold" style={{ color: 'var(--red)' }}>
                    ❌ {codeError}
                  </p>
                )}
                <button
                  onClick={handleActivate}
                  disabled={codeLoading || !codeInput.trim()}
                  className="w-full py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)', color: '#fff' }}
                >
                  {codeLoading ? (
                    <><Loader2 size={18} className="animate-spin" /> {sw ? 'Inakagua...' : 'Checking...'}</>
                  ) : (
                    sw ? 'Fungua SmartCherehani' : 'Activate SmartCherehani'
                  )}
                </button>
              </div>

              {/* Support */}
              <p className="text-[11px] mt-5 text-center" style={{ color: 'var(--ink2)' }}>
                {sw ? 'Tatizo? Wasiliana nasi:' : 'Need help? Contact us:'}{' '}
                <span className="font-semibold" style={{ color: 'var(--navy)' }} translate="no">0764 515 147</span>
              </p>
            </>
          )}
        </div>
      ) : (
        <main className="flex-1 pb-24 overflow-x-hidden">
          {children}
        </main>
      )}

      {/* ── BOTTOM TAB BAR ── */}
      {!locked && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 flex"
          style={{
            background: 'var(--surface)',
            borderTop: '1px solid var(--border)',
            boxShadow: '0 -4px 20px rgba(0,43,91,0.08)',
          }}
        >
          {tabs.map(({ href, icon: Icon, label }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 relative"
                style={{ color: active ? 'var(--navy)' : 'var(--ink2)' }}
              >
                {active && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full"
                    style={{ width: 32, height: 3, background: 'var(--gold)' }}
                  />
                )}
                <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
                <span className="text-[10px] font-semibold leading-none" style={{ color: active ? 'var(--navy)' : 'var(--ink2)' }}>
                  {label}
                </span>
              </Link>
            )
          })}
          {/* Hidden admin link — tiny gear icon, far right */}
          <Link
            href="/setup"
            className="flex flex-col items-center justify-center gap-0.5 py-2.5 px-3 relative"
            style={{ color: pathname === '/setup' ? 'var(--navy)' : 'var(--border)' }}
            title="Setup"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </Link>
        </nav>
      )}
    </div>
  )
}
