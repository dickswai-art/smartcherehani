'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { Shell } from '@/components/Shell'
import { Camera, ImageIcon, X, Search, CheckCircle2 } from 'lucide-react'

interface Customer {
  id: string
  name: string
  phone: string
  chest?: string; waist?: string; hips?: string; shoulder?: string
  sleeveLength?: string; neck?: string; backLength?: string; frontLength?: string
  thigh?: string; inseam?: string; notes?: string
}

// All possible measurement keys
const ALL_MEAS_KEYS = [
  'chest','waist','hips','shoulder','sleeveLength',
  'neck','backLength','frontLength','thigh','inseam',
] as const
type MeasKey = typeof ALL_MEAS_KEYS[number]

// Which measurements each garment type uses (by index in garments array)
// sw garments: Gauni la Harusi, Suti ya Bwana, Sketi, Suruali, Kaptura, Shati, Blauzi, Nguo ya Mtoto, Nyingine
// en garments: Wedding Gown, Men's Suit, Skirt, Trousers, Shorts, Shirt, Blouse, Child's Clothing, Other
const GARMENT_MEAS: Record<number, MeasKey[]> = {
  0: ['chest','waist','hips','shoulder','sleeveLength','neck','backLength','frontLength'],  // Gauni/Gown
  1: ['chest','waist','hips','shoulder','sleeveLength','neck','backLength','thigh','inseam'], // Suti/Suit
  2: ['waist','hips','backLength','frontLength'],                                            // Sketi/Skirt
  3: ['waist','hips','thigh','inseam','backLength'],                                        // Suruali/Trousers
  4: ['waist','hips','thigh','inseam'],                                                     // Kaptura/Shorts
  5: ['chest','shoulder','sleeveLength','neck','backLength','frontLength'],                  // Shati/Shirt
  6: ['chest','waist','shoulder','sleeveLength','neck','backLength','frontLength'],          // Blauzi/Blouse
  7: ['chest','waist','hips','shoulder','sleeveLength','backLength'],                        // Mtoto/Child
  8: ALL_MEAS_KEYS as unknown as MeasKey[],                                                 // Other — all
}

async function uploadPhoto(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/upload', { method: 'POST', body: form })
  const data = await res.json()
  if (!data.url) throw new Error('Upload failed')
  return data.url
}

export default function NewOrderPage() {
  const { lang } = useAppStore()
  const tx = t[lang]
  const f = tx.form
  const router = useRouter()

  // Customer
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [picked, setPicked] = useState<Customer | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  // Garment
  const [garmentIdx, setGarmentIdx] = useState(0)

  // Unit toggle: 'in' | 'cm'
  const [unit, setUnit] = useState<'in' | 'cm'>('in')

  // Measurements
  const [meas, setMeas] = useState<Record<MeasKey, string>>({
    chest:'', waist:'', hips:'', shoulder:'', sleeveLength:'',
    neck:'', backLength:'', frontLength:'', thigh:'', inseam:'',
  })

  // Order details
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')

  // Payment
  const [totalPrice, setTotalPrice] = useState('')
  const [advancePaid, setAdvancePaid] = useState('')

  // Fabric photo
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  // Sketch photo
  const [sketchFile, setSketchFile] = useState<File | null>(null)
  const [sketchPreview, setSketchPreview] = useState<string | null>(null)
  const sketchCamRef = useRef<HTMLInputElement>(null)
  const sketchGalRef = useRef<HTMLInputElement>(null)

  // Submit
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  // Derived: which measurements to show for this garment
  const activeMeasKeys = GARMENT_MEAS[garmentIdx] ?? (ALL_MEAS_KEYS as unknown as MeasKey[])

  // Balance = total - advance
  const balance = (() => {
    const t = parseFloat(totalPrice) || 0
    const a = parseFloat(advancePaid) || 0
    if (!t && !a) return null
    return Math.max(0, t - a)
  })()

  // Search customers
  useEffect(() => {
    if (search.length < 2) { setResults([]); return }
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/customers?q=${encodeURIComponent(search)}`)
      const data = await res.json()
      setResults(Array.isArray(data) ? data : [])
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const pickCustomer = (c: Customer) => {
    setPicked(c)
    setName(c.name)
    setPhone(c.phone)
    setSearch('')
    setResults([])
    const m: Record<MeasKey, string> = { chest:'', waist:'', hips:'', shoulder:'', sleeveLength:'', neck:'', backLength:'', frontLength:'', thigh:'', inseam:'' }
    for (const k of ALL_MEAS_KEYS) {
      m[k] = (c[k as keyof Customer] as string | undefined) || ''
    }
    setMeas(m)
  }

  const handlePhoto = (file: File | null) => {
    if (!file) return
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setPhotoPreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handlePhoto2 = (file: File | null) => {
    if (!file) return
    setSketchFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setSketchPreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) return
    setSaving(true)
    try {
      let customerId = picked?.id
      const custPayload = {
        name: name.trim(), phone: phone.trim(),
        ...Object.fromEntries(ALL_MEAS_KEYS.map((k) => [k, meas[k] || null])),
      }
      if (customerId) {
        await fetch(`/api/customers/${customerId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(custPayload),
        })
      } else {
        const res = await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(custPayload),
        })
        const cust = await res.json()
        customerId = cust.id
      }

      let fabricPhotoUrl = null
      let sketchPhotoUrl = null
      if (photoFile) fabricPhotoUrl = await uploadPhoto(photoFile)
      if (sketchFile) sketchPhotoUrl = await uploadPhoto(sketchFile)

      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerId,
          garmentType: tx.garments[garmentIdx],
          description: description.trim() || null,
          dueDate: dueDate || null,
          fabricPhotoUrl,
          sketchPhotoUrl,
          totalPrice: totalPrice || null,
          advancePaid: advancePaid || null,
          measUnit: unit,
        }),
      })

      setDone(true)
      setTimeout(() => router.push('/'), 1200)
    } catch {
      setSaving(false)
    }
  }

  const measLabels: Record<MeasKey, string> = {
    chest: f.chest, waist: f.waist, hips: f.hips, shoulder: f.shoulder,
    sleeveLength: f.sleeve, neck: f.neck, backLength: f.back,
    frontLength: f.front, thigh: f.thigh, inseam: f.inseam,
  }

  if (done) {
    return (
      <Shell>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <CheckCircle2 size={56} style={{ color: 'var(--green)' }} />
          <p className="text-xl font-semibold">{f.saved}</p>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <form onSubmit={handleSubmit} className="max-w-lg mx-auto px-4 pt-4 space-y-5">
        <h1 className="text-lg font-semibold" style={{ color: 'var(--ink)' }}>{f.title}</h1>

        {/* ── CUSTOMER ── */}
        <section className="rounded-xl p-4 space-y-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--gold)' }}>
            {f.customerSection}
          </p>

          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink2)' }} />
            <input
              type="text"
              placeholder={f.existing}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg text-sm"
              style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
            />
          </div>
          {results.length > 0 && (
            <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
              {results.map((c) => (
                <button
                  key={c.id} type="button"
                  onClick={() => pickCustomer(c)}
                  className="w-full text-left px-3 py-2.5 text-sm border-b last:border-0 hover:bg-gray-50"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="ml-2 text-xs" style={{ color: 'var(--ink2)' }} translate="no">{c.phone}</span>
                </button>
              ))}
            </div>
          )}

          {picked && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg text-sm"
              style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
              <span>✓ {picked.name}</span>
              <button type="button" onClick={() => { setPicked(null); setName(''); setPhone('') }}>
                <X size={14} />
              </button>
            </div>
          )}

          <input
            required placeholder={f.name} value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg text-sm"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
          />
          <input
            required placeholder={f.phone} value={phone} type="tel"
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg text-sm"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
          />
        </section>

        {/* ── GARMENT TYPE ── */}
        <section className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--gold)' }}>
            {f.garment}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {tx.garments.map((g, idx) => (
              <button
                key={g} type="button"
                onClick={() => setGarmentIdx(idx)}
                className="py-2.5 px-3 rounded-lg text-sm font-medium text-left border transition-colors"
                style={{
                  background: garmentIdx === idx ? 'var(--ink)' : 'var(--bg)',
                  color: garmentIdx === idx ? '#fff' : 'var(--ink)',
                  borderColor: garmentIdx === idx ? 'var(--ink)' : 'var(--border)',
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        {/* ── MEASUREMENTS ── */}
        <section className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {/* Header row: label + unit toggle */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--gold)' }}>
              {f.measurements}
            </p>
            {/* Unit toggle pill */}
            <div
              className="flex rounded-full overflow-hidden text-xs font-semibold"
              style={{ border: '1px solid var(--border)', background: 'var(--bg)' }}
            >
              <button
                type="button"
                onClick={() => setUnit('in')}
                className="px-3 py-1 transition-colors"
                style={{
                  background: unit === 'in' ? 'var(--ink)' : 'transparent',
                  color: unit === 'in' ? '#fff' : 'var(--ink2)',
                }}
              >
                {f.unitIn}
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className="px-3 py-1 transition-colors"
                style={{
                  background: unit === 'cm' ? 'var(--ink)' : 'transparent',
                  color: unit === 'cm' ? '#fff' : 'var(--ink2)',
                }}
              >
                {f.unitCm}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-3">
            {activeMeasKeys.map((k) => (
              <div key={k}>
                <label className="text-xs block mb-1" style={{ color: 'var(--ink2)' }}>
                  {measLabels[k]}
                </label>
                <div className="relative">
                  <input
                    type="number" inputMode="decimal" step="0.5"
                    placeholder="—"
                    value={meas[k]}
                    onChange={(e) => setMeas((prev) => ({ ...prev, [k]: e.target.value }))}
                    className="w-full pl-3 pr-8 py-2 rounded-lg text-sm"
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs" style={{ color: 'var(--ink2)' }}>
                    {unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <textarea
            placeholder={f.customerNotes}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full mt-3 px-3 py-2.5 rounded-lg text-sm resize-none"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
          />
        </section>

        {/* ── PAYMENT ── */}
        <section className="rounded-xl p-4 space-y-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--gold)' }}>
            {f.payment}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs block mb-1" style={{ color: 'var(--ink2)' }}>{f.totalPrice}</label>
              <input
                type="number" inputMode="numeric" min="0" placeholder="0"
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="text-xs block mb-1" style={{ color: 'var(--ink2)' }}>{f.advancePaid}</label>
              <input
                type="number" inputMode="numeric" min="0" placeholder="0"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
              />
            </div>
          </div>
          {/* Live balance display */}
          {balance !== null && (
            <div
              className="flex items-center justify-between px-3 py-2.5 rounded-lg"
              style={{
                background: balance === 0 ? 'var(--green-bg)' : 'var(--gold-bg)',
                border: `1px solid ${balance === 0 ? 'var(--green)' : 'var(--gold)'}`,
              }}
            >
              <span className="text-sm font-medium" style={{ color: balance === 0 ? 'var(--green)' : 'var(--gold)' }}>
                {f.balance}
              </span>
              <span className="text-sm font-bold" style={{ color: balance === 0 ? 'var(--green)' : 'var(--gold)' }} translate="no">
                TZS {balance.toLocaleString()}
              </span>
            </div>
          )}
        </section>

        {/* ── FABRIC PHOTO ── */}
        <section className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--gold)' }}>
            {f.fabric}
          </p>

          {photoPreview ? (
            <div className="relative">
              <img src={photoPreview} alt="Kitambaa" className="w-full h-40 object-cover rounded-lg" />
              <button
                type="button"
                onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                className="absolute top-2 right-2 rounded-full p-1"
                style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <input ref={cameraRef} type="file" accept="image/*" capture="environment"
                className="hidden" onChange={(e) => handlePhoto(e.target.files?.[0] || null)} />
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 py-5 rounded-lg border-2 border-dashed text-sm font-medium"
                style={{ borderColor: 'var(--gold)', color: 'var(--gold)', background: 'var(--gold-bg)' }}
              >
                <Camera size={26} />
                {f.takePic}
              </button>
              <input ref={galleryRef} type="file" accept="image/*"
                className="hidden" onChange={(e) => handlePhoto(e.target.files?.[0] || null)} />
              <button
                type="button"
                onClick={() => galleryRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 py-5 rounded-lg border-2 border-dashed text-sm font-medium"
                style={{ borderColor: 'var(--border)', color: 'var(--ink2)', background: 'var(--bg)' }}
              >
                <ImageIcon size={26} />
                {f.choosePic}
              </button>
            </div>
          )}
        </section>

        {/* ── SKETCH PHOTO ── */}
        <section className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--gold)' }}>
            {lang === 'sw' ? 'Mchoro wa Nguo' : 'Garment Sketch'}
          </p>
          <p className="text-xs mb-3" style={{ color: 'var(--ink2)' }}>
            {lang === 'sw' ? 'Piga picha mchoro uliochora wa jinsi nguo itakavyoonekana' : 'Take a photo of the hand-drawn garment sketch'}
          </p>

          {sketchPreview ? (
            <div className="relative">
              <img src={sketchPreview} alt="Mchoro" className="w-full h-40 object-cover rounded-lg" />
              <button
                type="button"
                onClick={() => { setSketchFile(null); setSketchPreview(null) }}
                className="absolute top-2 right-2 rounded-full p-1"
                style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <input ref={sketchCamRef} type="file" accept="image/*" capture="environment"
                className="hidden" onChange={(e) => handlePhoto2(e.target.files?.[0] || null)} />
              <button
                type="button"
                onClick={() => sketchCamRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 py-5 rounded-lg border-2 border-dashed text-sm font-medium"
                style={{ borderColor: '#6B6B6B', color: '#6B6B6B', background: '#F7F7F5' }}
              >
                <Camera size={26} />
                {lang === 'sw' ? 'Piga Picha' : 'Take Photo'}
              </button>
              <input ref={sketchGalRef} type="file" accept="image/*"
                className="hidden" onChange={(e) => handlePhoto2(e.target.files?.[0] || null)} />
              <button
                type="button"
                onClick={() => sketchGalRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 py-5 rounded-lg border-2 border-dashed text-sm font-medium"
                style={{ borderColor: 'var(--border)', color: 'var(--ink2)', background: 'var(--bg)' }}
              >
                <ImageIcon size={26} />
                {lang === 'sw' ? 'Chagua Picha' : 'Choose Photo'}
              </button>
            </div>
          )}
        </section>

        {/* ── DUE DATE ── */}
        <section className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--gold)' }}>
            {f.dueDate}
          </p>
          <input
            type="date" value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg text-sm"
            style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
          />
        </section>

        {/* ── SAVE ── */}
        <button
          type="submit" disabled={saving}
          className="w-full py-4 rounded-xl text-base font-bold disabled:opacity-50"
          style={{ background: 'var(--ink)', color: '#fff' }}
        >
          {saving ? '...' : f.save}
        </button>

        <div className="h-2" />
      </form>
    </Shell>
  )
}
