'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSubStore } from '@/lib/store'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import {
  Smartphone, CheckCircle2, Loader2, ShieldCheck, ArrowLeft,
} from 'lucide-react'

type Step = 'choose' | 'prompt' | 'pin' | 'processing' | 'success'

const NETWORKS = [
  { id: 'mpesa',   label: 'M-Pesa',      color: '#E5001A', prefix: '255 06x / 07x' },
  { id: 'tigopesa', label: 'Tigo Pesa',  color: '#0082CA', prefix: '255 07x' },
  { id: 'airtel',  label: 'Airtel Money', color: '#ED1C24', prefix: '255 078 / 068' },
  { id: 'halotel', label: 'HaloPesa',    color: '#F7941D', prefix: '255 062' },
]

export default function PayPage() {
  const router = useRouter()
  const { lang } = useAppStore()
  const tx = t[lang]
  const { subStatus } = useSubStore()

  const [step, setStep] = useState<Step>('choose')
  const [network, setNetwork] = useState(NETWORKS[0])
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState(false)

  // Labels
  const L = {
    title:       lang === 'sw' ? 'Lipa Usajili'             : 'Pay Subscription',
    subtitle:    lang === 'sw' ? 'Chagua mtandao wako'      : 'Choose your network',
    amount:      lang === 'sw' ? 'Kiasi: TZS 1,000 / mwezi' : 'Amount: TZS 1,000 / month',
    phoneLabel:  lang === 'sw' ? 'Namba yako ya simu'       : 'Your phone number',
    phonePh:     lang === 'sw' ? 'mfano: 0712345678'        : 'e.g. 0712345678',
    next:        lang === 'sw' ? 'Endelea'                  : 'Continue',
    promptTitle: lang === 'sw' ? 'Ombi limetumwa!'          : 'Request sent!',
    promptDesc:  lang === 'sw'
      ? (n: string) => `Tumekutumia ombi la malipo ya TZS 1,000 kwenye ${n} yako. Ingiza PIN yako hapa chini kuthibitisha.`
      : (n: string) => `We've sent a TZS 1,000 payment request to your ${n}. Enter your PIN below to confirm.`,
    pinLabel:    lang === 'sw' ? 'Ingiza PIN yako'          : 'Enter your PIN',
    pinPh:       '• • • • •',
    confirm:     lang === 'sw' ? 'Thibitisha Malipo'        : 'Confirm Payment',
    wrongPin:    lang === 'sw' ? 'PIN si sahihi. Jaribu tena.' : 'Wrong PIN. Try again.',
    processing:  lang === 'sw' ? 'Inashughulikia malipo...' : 'Processing payment...',
    successTitle:lang === 'sw' ? 'Malipo Yamefanikiwa! 🎉'  : 'Payment Successful! 🎉',
    successDesc: lang === 'sw'
      ? 'Asante! Usajili wako umefanywa. Una siku 30 zaidi za kutumia Msufini.'
      : 'Thank you! Your subscription is active. You have 30 more days to use Msufini.',
    goApp:       lang === 'sw' ? 'Rudi kwenye App'          : 'Back to App',
    secure:      lang === 'sw' ? 'Malipo salama — Nguvu ya Flutterwave' : 'Secure payment — Powered by Flutterwave',
    trial:       lang === 'sw' ? 'Mazoezi tu — pesa za kweli hazitachukuliwa' : 'Demo mode — no real money will be charged',
    back:        lang === 'sw' ? 'Rudi'                     : 'Back',
  }

  const handleConfirmPin = () => {
    // Mock: any 4+ digit PIN works; "0000" simulates failure
    if (pin === '0000' || pin.length < 4) {
      setPinError(true)
      setPin('')
      return
    }
    setPinError(false)
    setStep('processing')
    setTimeout(() => {
      setStep('success')
    }, 2500)
  }

  // ── Success ──
  if (step === 'success') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ background: 'var(--bg)' }}>
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
          style={{ background: 'var(--green-bg)' }}>
          <CheckCircle2 size={44} style={{ color: 'var(--green)' }} />
        </div>
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--ink)' }}>{L.successTitle}</h1>
        <p className="text-sm mb-8 leading-relaxed" style={{ color: 'var(--ink2)', maxWidth: 300 }}>
          {L.successDesc}
        </p>
        <button
          onClick={() => router.push('/')}
          className="w-full max-w-xs py-4 rounded-xl font-bold text-base"
          style={{ background: 'var(--ink)', color: '#fff' }}
        >
          {L.goApp}
        </button>
        <p className="text-xs mt-6" style={{ color: 'var(--ink2)' }}>
          🔒 {L.secure}
        </p>
      </div>
    )
  }

  // ── Processing ──
  if (step === 'processing') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
        style={{ background: 'var(--bg)' }}>
        <Loader2 size={48} className="animate-spin mb-5" style={{ color: 'var(--gold)' }} />
        <p className="text-base font-semibold" style={{ color: 'var(--ink)' }}>{L.processing}</p>
        <p className="text-xs mt-2" style={{ color: 'var(--ink2)' }}>TZS 1,000 — {network.label}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 flex items-center gap-3 px-4 h-12 border-b"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {step !== 'choose' && (
          <button onClick={() => setStep(step === 'pin' ? 'prompt' : 'choose')}>
            <ArrowLeft size={20} style={{ color: 'var(--ink2)' }} />
          </button>
        )}
        <span className="font-semibold text-base">✂️ Msufini</span>
      </header>

      <div className="flex-1 max-w-md mx-auto w-full px-4 py-6">
        {/* Demo banner */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-lg mb-5 text-xs font-medium"
          style={{ background: '#FFF7E6', color: '#B8962E', border: '1px solid #F5D78A' }}
        >
          <ShieldCheck size={14} />
          <span>{L.trial}</span>
        </div>

        {/* ── Step: choose network + phone ── */}
        {(step === 'choose') && (
          <>
            <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--ink)' }}>{L.title}</h1>
            <p className="text-sm mb-1" style={{ color: 'var(--ink2)' }}>{L.amount}</p>
            <p className="text-xs mb-5" style={{ color: 'var(--ink2)' }}>{L.subtitle}</p>

            {/* Network buttons */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {NETWORKS.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setNetwork(n)}
                  className="flex items-center gap-2.5 px-3 py-3 rounded-xl border-2 text-left transition-all"
                  style={{
                    borderColor: network.id === n.id ? n.color : 'var(--border)',
                    background: network.id === n.id ? n.color + '12' : 'var(--surface)',
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ background: n.color }}
                  >
                    {n.label[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--ink)' }}>{n.label}</p>
                    <p className="text-[10px]" style={{ color: 'var(--ink2)' }} translate="no">{n.prefix}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Phone input */}
            <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--ink2)' }}>
              {L.phoneLabel}
            </label>
            <div className="relative mb-5">
              <Smartphone size={16} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--ink2)' }} />
              <input
                type="tel"
                placeholder={L.phonePh}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-4 py-3 rounded-xl text-base"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <button
              onClick={() => setStep('prompt')}
              disabled={phone.length < 9}
              className="w-full py-4 rounded-xl font-bold text-base disabled:opacity-40"
              style={{ background: network.color, color: '#fff' }}
            >
              {L.next} →
            </button>
          </>
        )}

        {/* ── Step: prompt sent ── */}
        {step === 'prompt' && (
          <>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-5 mx-auto"
              style={{ background: network.color + '18' }}
            >
              <Smartphone size={32} style={{ color: network.color }} />
            </div>
            <h2 className="text-xl font-bold text-center mb-3" style={{ color: 'var(--ink)' }}>
              {L.promptTitle}
            </h2>
            <p className="text-sm text-center mb-6 leading-relaxed px-2" style={{ color: 'var(--ink2)' }}>
              {L.promptDesc(network.label)}
            </p>

            {/* PIN input */}
            <label className="text-xs font-semibold block mb-1.5" style={{ color: 'var(--ink2)' }}>
              {L.pinLabel}
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder={L.pinPh}
              value={pin}
              onChange={(e) => { setPin(e.target.value); setPinError(false) }}
              className="w-full px-4 py-3.5 rounded-xl text-center text-2xl tracking-widest mb-2"
              style={{
                background: 'var(--surface)',
                border: `2px solid ${pinError ? 'var(--red)' : 'var(--border)'}`,
                color: 'var(--ink)',
                letterSpacing: '0.3em',
              }}
            />
            {pinError && (
              <p className="text-xs text-center mb-3" style={{ color: 'var(--red)' }}>{L.wrongPin}</p>
            )}
            {!pinError && <div className="mb-4" />}

            <button
              onClick={handleConfirmPin}
              disabled={pin.length < 4}
              className="w-full py-4 rounded-xl font-bold text-base disabled:opacity-40"
              style={{ background: 'var(--ink)', color: '#fff' }}
            >
              {L.confirm}
            </button>

            <p className="text-[11px] text-center mt-3" style={{ color: 'var(--ink2)' }}>
              {lang === 'sw' ? 'Kwa mazoezi, ingiza PIN yoyote (isipokuwa 0000)' : 'For demo, enter any PIN (except 0000)'}
            </p>
          </>
        )}

        <p className="text-[11px] text-center mt-8" style={{ color: 'var(--ink2)' }}>
          🔒 {L.secure}
        </p>
      </div>
    </div>
  )
}
