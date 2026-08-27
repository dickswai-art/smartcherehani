'use client'
import { useState, useEffect, useCallback } from 'react'
import { Copy, Plus, RefreshCw, CheckCircle2, Clock, XCircle, Eye, EyeOff, Loader2 } from 'lucide-react'

interface Code {
  id: string
  code: string
  payerPhone: string
  amount: number
  used: boolean
  usedAt: string | null
  deviceId: string | null
  notes: string | null
  expiresAt: string
  createdAt: string
}

const ADMIN_PASS_KEY = 'sc-admin-pass'

function fmt(dateStr: string | null) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('sw-TZ', { dateStyle: 'short', timeStyle: 'short' })
}

function daysUntilExpiry(expiresAt: string) {
  return Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000)
}

export default function AdminPage() {
  const [pass, setPass] = useState('')
  const [savedPass, setSavedPass] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [authError, setAuthError] = useState('')

  const [codes, setCodes] = useState<Code[]>([])
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  // New code form
  const [newPhone, setNewPhone] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [generating, setGenerating] = useState(false)
  const [justGenerated, setJustGenerated] = useState<Code | null>(null)

  // Load stored pass on mount
  useEffect(() => {
    const p = sessionStorage.getItem(ADMIN_PASS_KEY)
    if (p) { setSavedPass(p); tryAuth(p) }
  }, [])

  const tryAuth = useCallback(async (p: string) => {
    setLoading(true)
    const res = await fetch('/api/codes', { headers: { 'x-admin-pass': p } })
    if (res.ok) {
      const data = await res.json()
      setCodes(data)
      setSavedPass(p)
      sessionStorage.setItem(ADMIN_PASS_KEY, p)
      setAuthed(true)
      setAuthError('')
    } else {
      setAuthError('Nenosiri si sahihi.')
      sessionStorage.removeItem(ADMIN_PASS_KEY)
    }
    setLoading(false)
  }, [])

  const reload = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/codes', { headers: { 'x-admin-pass': savedPass } })
    if (res.ok) setCodes(await res.json())
    setLoading(false)
  }, [savedPass])

  const generateCode = async () => {
    if (!newPhone.trim()) return
    setGenerating(true)
    const res = await fetch('/api/codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pass': savedPass },
      body: JSON.stringify({ payerPhone: newPhone.trim(), amount: 1230, notes: newNotes.trim() || null }),
    })
    if (res.ok) {
      const newCode = await res.json()
      setJustGenerated(newCode)
      setNewPhone('')
      setNewNotes('')
      reload()
    }
    setGenerating(false)
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {})
    setCopied(code)
    setTimeout(() => setCopied(null), 2000)
  }

  // Stats
  const total = codes.length
  const used = codes.filter(c => c.used).length
  const active = codes.filter(c => !c.used && new Date(c.expiresAt) > new Date()).length
  const expired = codes.filter(c => !c.used && new Date(c.expiresAt) <= new Date()).length
  const revenue = used * 1230

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4"
        style={{ background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)' }}>
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            <p className="text-3xl font-black" style={{ color: '#D4AF37' }}>Smart<span style={{ color: '#fff' }}>Cherehani</span></p>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>Admin Panel</p>
          </div>

          <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <p className="text-sm font-semibold mb-3" style={{ color: '#fff' }}>Ingiza Nenosiri la Admin</p>
            <div className="relative mb-3">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Nenosiri..."
                value={pass}
                onChange={(e) => { setPass(e.target.value); setAuthError('') }}
                onKeyDown={(e) => e.key === 'Enter' && tryAuth(pass)}
                className="w-full px-4 py-3 pr-12 rounded-xl text-base font-medium"
                style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
              />
              <button
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'rgba(255,255,255,0.6)' }}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {authError && <p className="text-xs mb-3 font-semibold" style={{ color: '#FCA5A5' }}>❌ {authError}</p>}
            <button
              onClick={() => tryAuth(pass)}
              disabled={loading || !pass.trim()}
              className="w-full py-3 rounded-xl font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: '#D4AF37', color: '#002B5B' }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Ingia →'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: '#F4F6FB' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 px-4 py-3 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)', boxShadow: '0 2px 12px rgba(0,43,91,0.3)' }}
      >
        <div>
          <p className="font-black text-base" style={{ color: '#D4AF37' }}>SmartCherehani</p>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>Admin Panel</p>
        </div>
        <button
          onClick={reload}
          className="p-2 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Zote', value: total, color: '#002B5B', bg: '#EEF3FA' },
            { label: 'Zimetumika', value: used, color: '#1E7A45', bg: '#E6F4ED' },
            { label: 'Hai', value: active, color: '#C9A227', bg: '#FBF5E0' },
            { label: 'Mapato', value: `${(revenue/1000).toFixed(0)}k`, color: '#002B5B', bg: '#EEF3FA' },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: s.bg, border: `1px solid ${s.color}22` }}>
              <p className="text-xl font-black leading-none mb-0.5" style={{ color: s.color }} translate="no">{s.value}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: s.color }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Just generated — highlight */}
        {justGenerated && (
          <div
            className="rounded-2xl p-4"
            style={{ background: '#E6F4ED', border: '2px solid #1E7A45' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 size={18} style={{ color: '#1E7A45' }} />
              <p className="font-bold text-sm" style={{ color: '#1E7A45' }}>Kodi Mpya Imetengenezwa!</p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-2xl font-black tracking-widest" style={{ color: '#002B5B' }} translate="no">
                {justGenerated.code}
              </p>
              <button
                onClick={() => copyCode(justGenerated.code)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm"
                style={{ background: '#002B5B', color: '#fff' }}
              >
                {copied === justGenerated.code ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                {copied === justGenerated.code ? 'Imenakiliwa!' : 'Nakili'}
              </button>
            </div>
            <p className="text-xs mt-2" style={{ color: '#5A6E8C' }}>
              Mtume kwa: <span className="font-bold" translate="no">{justGenerated.payerPhone}</span>
              {' · '}Inaisha: <span translate="no">{fmt(justGenerated.expiresAt)}</span>
            </p>
          </div>
        )}

        {/* Generate new code */}
        <div className="rounded-2xl p-4" style={{ background: '#fff', border: '1px solid #DDE4EF', boxShadow: '0 2px 12px rgba(0,43,91,0.06)' }}>
          <p className="font-bold text-sm mb-3 flex items-center gap-2" style={{ color: '#002B5B' }}>
            <Plus size={16} /> Tengeneza Kodi Mpya
          </p>
          <div className="space-y-2">
            <input
              type="tel"
              placeholder="Simu ya mlipaji (mfano: 0712345678)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#F4F6FB', border: '1px solid #DDE4EF', color: '#002B5B' }}
              translate="no"
            />
            <input
              type="text"
              placeholder="Maelezo (si lazima)"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm"
              style={{ background: '#F4F6FB', border: '1px solid #DDE4EF', color: '#002B5B' }}
            />
            <button
              onClick={generateCode}
              disabled={generating || !newPhone.trim()}
              className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)', color: '#fff' }}
            >
              {generating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {generating ? 'Inatengeneza...' : 'Tengeneza Kodi — TZS 1,230'}
            </button>
          </div>
        </div>

        {/* Codes list */}
        <div>
          <p className="font-bold text-sm mb-3" style={{ color: '#002B5B' }}>
            Kodi Zote ({total})
          </p>
          <div className="space-y-2">
            {codes.map(c => {
              const isExpired = !c.used && new Date(c.expiresAt) <= new Date()
              const daysLeft = daysUntilExpiry(c.expiresAt)
              return (
                <div
                  key={c.id}
                  className="rounded-xl p-3"
                  style={{
                    background: '#fff',
                    border: `1px solid ${c.used ? '#7CC99A' : isExpired ? '#FCA5A5' : '#DDE4EF'}`,
                    opacity: isExpired ? 0.7 : 1,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      {/* Code + status */}
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-black text-base tracking-wider" style={{ color: '#002B5B' }} translate="no">
                          {c.code}
                        </p>
                        {c.used ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#E6F4ED', color: '#1E7A45' }}>
                            <CheckCircle2 size={9} className="inline mr-0.5" />IMETUMIKA
                          </span>
                        ) : isExpired ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#FEF2F0', color: '#C0392B' }}>
                            <XCircle size={9} className="inline mr-0.5" />IMEISHA
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: '#FBF5E0', color: '#8A6A00' }}>
                            <Clock size={9} className="inline mr-0.5" />MPYA · {daysLeft}d
                          </span>
                        )}
                      </div>
                      {/* Meta */}
                      <p className="text-xs" style={{ color: '#5A6E8C' }} translate="no">
                        📱 {c.payerPhone}
                        {c.notes ? ` · ${c.notes}` : ''}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: '#5A6E8C' }}>
                        {c.used
                          ? `✓ Ilitumika: ${fmt(c.usedAt)}`
                          : `Imetolewa: ${fmt(c.createdAt)} · Inaisha: ${fmt(c.expiresAt)}`}
                      </p>
                    </div>
                    {/* Copy button — only for unused, non-expired */}
                    {!c.used && !isExpired && (
                      <button
                        onClick={() => copyCode(c.code)}
                        className="p-2 rounded-lg shrink-0"
                        style={{ background: '#EEF3FA', color: '#002B5B' }}
                      >
                        {copied === c.code ? <CheckCircle2 size={16} style={{ color: '#1E7A45' }} /> : <Copy size={16} />}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
            {codes.length === 0 && (
              <p className="text-sm text-center py-8" style={{ color: '#5A6E8C' }}>
                Hakuna kodi bado. Tengeneza ya kwanza!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
