'use client'
import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { Shell } from '@/components/Shell'
import { Trash2, MessageSquare, CheckCircle2, User, Ruler } from 'lucide-react'

type Status = 'new_order' | 'cutting' | 'sewing' | 'fitting' | 'ready_for_pickup'

interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerPhone: string
  customerId: string | null
  garmentType: string
  description: string | null
  dueDate: string | null
  status: Status
  fabricPhotoUrl: string | null
  sketchPhotoUrl: string | null
  totalPrice: string | null
  advancePaid: string | null
  measUnit: string | null
  smsSent: string
  createdAt: string
}

interface Customer {
  id: string
  name: string
  phone: string
  chest?: string; waist?: string; hips?: string; shoulder?: string
  sleeveLength?: string; neck?: string; backLength?: string; frontLength?: string
  thigh?: string; inseam?: string; notes?: string
}

const STATUS_NEXT: Record<Status, Status | null> = {
  new_order: 'cutting',
  cutting: 'sewing',
  sewing: 'fitting',
  fitting: 'ready_for_pickup',
  ready_for_pickup: null,
}

const STATUS_COLOR: Record<Status, { bg: string; text: string; border: string }> = {
  new_order:        { bg: '#EEF3FA', text: '#003F80', border: '#B8CFEC' },
  cutting:          { bg: '#FBF5E0', text: '#8A6A00', border: '#E8CE7A' },
  sewing:           { bg: '#EBF1FB', text: '#1A56A4', border: '#9BBDE8' },
  fitting:          { bg: '#F3EBFB', text: '#6D28D9', border: '#C4A8F0' },
  ready_for_pickup: { bg: '#E6F4ED', text: '#1E7A45', border: '#7CC99A' },
}

// Garment emoji map (same index order as garments array)
const GARMENT_EMOJI = ['👗','🤵','👗','👖','🩳','👔','👚','🧒','✂️']

function daysUntil(dateStr: string) {
  return Math.ceil(
    (new Date(dateStr).setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / 86400000
  )
}

// Measurement field order and keys
const MEAS_KEYS = [
  'chest','waist','hips','shoulder','sleeveLength',
  'neck','backLength','frontLength','thigh','inseam',
] as const
type MeasKey = typeof MEAS_KEYS[number]

function CustomerSheet({
  order, tx, onClose,
}: {
  order: Order
  tx: typeof t.sw
  onClose: () => void
}) {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)
  const f = tx.form
  const o = tx.orders

  useEffect(() => {
    if (!order.customerId) { setLoading(false); return }
    fetch(`/api/customers/${order.customerId}`)
      .then(r => r.json())
      .then(d => { setCustomer(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [order.customerId])

  const measLabels: Record<MeasKey, string> = {
    chest: f.chest, waist: f.waist, hips: f.hips, shoulder: f.shoulder,
    sleeveLength: f.sleeve, neck: f.neck, backLength: f.back,
    frontLength: f.front, thigh: f.thigh, inseam: f.inseam,
  }

  const hasMeas = customer && MEAS_KEYS.some(k => customer[k])

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={onClose}
    >
      {/* Sheet */}
      <div
        className="w-full rounded-t-2xl overflow-y-auto"
        style={{ background: 'var(--surface)', maxHeight: '88vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: 'var(--border)' }} />
        </div>

        <div className="px-4 pb-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-bold text-lg leading-tight" style={{ color: 'var(--ink)' }}>
                {order.customerName}
              </p>
              <p className="text-sm" style={{ color: 'var(--ink2)' }} translate="no">
                {order.customerPhone}
              </p>
            </div>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-sm font-medium"
              style={{ background: 'var(--bg)', color: 'var(--ink2)' }}
            >
              {o.close}
            </button>
          </div>

          {/* Order info */}
          <div
            className="rounded-xl p-3 mb-4 grid grid-cols-2 gap-y-2 gap-x-3 text-sm"
            style={{ background: 'var(--bg)' }}
          >
            <div>
              <p className="text-xs" style={{ color: 'var(--ink2)' }}>{tx.nav.orders}</p>
              <p className="font-semibold" style={{ color: 'var(--ink)' }} translate="no">{order.orderNumber}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--ink2)' }}>{f.garment}</p>
              <p className="font-semibold" style={{ color: 'var(--ink)' }}>{order.garmentType}</p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--ink2)' }}>{o.orderDate}</p>
              <p className="font-medium" style={{ color: 'var(--ink)' }}>
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            {order.dueDate && (
              <div>
                <p className="text-xs" style={{ color: 'var(--ink2)' }}>{o.dueDate}</p>
                <p className="font-medium" style={{ color: 'var(--ink)' }}>
                  {new Date(order.dueDate).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>

          {/* Photos — fabric + sketch */}
          {(order.fabricPhotoUrl || order.sketchPhotoUrl) && (
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--gold)' }}>
                {o.fabricPhoto}
              </p>
              <div className={`grid gap-3 ${order.fabricPhotoUrl && order.sketchPhotoUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {order.fabricPhotoUrl && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--ink2)' }}>
                      {tx.lang === 'EN' ? 'Fabric' : 'Kitambaa'}
                    </p>
                    <img
                      src={order.fabricPhotoUrl}
                      alt="Kitambaa"
                      className="w-full rounded-xl object-cover"
                      style={{ height: '160px', border: '1px solid var(--border)' }}
                    />
                  </div>
                )}
                {order.sketchPhotoUrl && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--ink2)' }}>
                      {tx.lang === 'EN' ? 'Sketch' : 'Mchoro'}
                    </p>
                    <img
                      src={order.sketchPhotoUrl}
                      alt="Mchoro"
                      className="w-full rounded-xl object-cover"
                      style={{ height: '160px', border: '1px solid var(--border)' }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Description / notes */}
          {order.description && (
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--gold)' }}>
                {o.notes}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                {order.description}
              </p>
            </div>
          )}

          {/* Payment summary */}
          {(order.totalPrice || order.advancePaid) && (() => {
            const total = parseFloat(order.totalPrice || '0') || 0
            const advance = parseFloat(order.advancePaid || '0') || 0
            const bal = Math.max(0, total - advance)
            return (
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--gold)' }}>
                  {o.payment}
                </p>
                <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                  {order.totalPrice && (
                    <div className="flex items-center justify-between px-4 py-3" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                      <span className="text-sm" style={{ color: 'var(--ink2)' }}>{o.totalPrice}</span>
                      <span className="text-sm font-bold" style={{ color: 'var(--ink)' }} translate="no">TZS {total.toLocaleString()}</span>
                    </div>
                  )}
                  {order.advancePaid && (
                    <div className="flex items-center justify-between px-4 py-3" style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                      <span className="text-sm" style={{ color: 'var(--ink2)' }}>{o.advancePaid}</span>
                      <span className="text-sm font-bold" style={{ color: 'var(--green)' }} translate="no">TZS {advance.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between px-4 py-3"
                    style={{ background: bal === 0 ? 'var(--green-bg)' : 'var(--gold-bg)' }}>
                    <span className="text-sm font-semibold" style={{ color: bal === 0 ? 'var(--green)' : 'var(--gold)' }}>{o.balance}</span>
                    <span className="text-sm font-bold" style={{ color: bal === 0 ? 'var(--green)' : 'var(--gold)' }} translate="no">TZS {bal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* Measurements */}
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--gold)' }}>
            {o.measurements}
          </p>

          {loading ? (
            <div className="flex justify-center py-4">
              <div className="w-5 h-5 rounded-full border-2 animate-spin"
                style={{ borderColor: 'var(--border)', borderTopColor: 'var(--gold)' }} />
            </div>
          ) : !hasMeas ? (
            <p className="text-sm py-2" style={{ color: 'var(--ink2)' }}>{o.noMeasurements}</p>
          ) : (
            <div
              className="rounded-xl overflow-hidden"
              style={{ border: '1px solid var(--border)' }}
            >
              {MEAS_KEYS.map((k, i) => {
                const val = customer?.[k]
                if (!val) return null
                return (
                  <div
                    key={k}
                    className="flex items-center justify-between px-4 py-3"
                    style={{
                      borderTop: i > 0 ? '1px solid var(--border)' : 'none',
                      background: i % 2 === 0 ? 'var(--surface)' : 'var(--bg)',
                    }}
                  >
                    <span className="text-sm" style={{ color: 'var(--ink2)' }}>
                      {measLabels[k]}
                    </span>
                    <span className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                      {val}{' '}
                      <span className="font-normal text-xs" style={{ color: 'var(--ink2)' }}>{order.measUnit || 'in'}</span>
                    </span>
                  </div>
                )
              })}
              {customer?.notes && (
                <div
                  className="px-4 py-3"
                  style={{ borderTop: '1px solid var(--border)', background: 'var(--bg)' }}
                >
                  <p className="text-xs mb-0.5" style={{ color: 'var(--ink2)' }}>{o.notes}</p>
                  <p className="text-sm" style={{ color: 'var(--ink)' }}>{customer.notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const { lang } = useAppStore()
  const tx = t[lang]
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [detailOrder, setDetailOrder] = useState<Order | null>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/orders')
    const data = await res.json()
    setOrders(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const moveNext = async (order: Order) => {
    const next = STATUS_NEXT[order.status]
    if (!next) return
    await fetch(`/api/orders/${order.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    })
    load()
    showToast(`✓ ${tx.status[next]}`)
  }

  const sendSMS = async (order: Order) => {
    await fetch(`/api/orders/${order.id}/sms`, { method: 'POST' })
    load()
    showToast(tx.orders.smsSent)
  }

  const deleteOrder = async (order: Order) => {
    if (!confirm(tx.orders.deleteConfirm)) return
    await fetch(`/api/orders/${order.id}`, { method: 'DELETE' })
    load()
  }

  const allStatuses: Status[] = ['new_order','cutting','sewing','fitting','ready_for_pickup']
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  return (
    <Shell>
      <div className="max-w-lg mx-auto px-4 pt-5">

        {/* ── Page header with count ── */}
        <div className="flex items-end justify-between mb-4">
          <div>
            <h1 className="text-2xl font-extrabold leading-tight" style={{ color: 'var(--navy)' }}>
              {tx.orders.title}
            </h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--ink2)' }}>
              {orders.length} {lang === 'sw' ? 'oda zote' : 'total orders'}
            </p>
          </div>
          {/* Mini stats */}
          {orders.length > 0 && (
            <div className="flex gap-2">
              {(['ready_for_pickup','sewing'] as Status[]).map(s => {
                const count = orders.filter(o => o.status === s).length
                if (!count) return null
                const col = STATUS_COLOR[s]
                return (
                  <div key={s} className="text-center px-2.5 py-1.5 rounded-xl"
                    style={{ background: col.bg, border: `1px solid ${col.border}` }}>
                    <p className="text-lg font-black leading-none" style={{ color: col.text }} translate="no">{count}</p>
                    <p className="text-[9px] font-semibold uppercase tracking-wide mt-0.5" style={{ color: col.text }}>
                      {tx.status[s]}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* ── Filter chips ── */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1 scrollbar-none">
          <button
            onClick={() => setFilter('all')}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
            style={{
              background: filter === 'all' ? 'var(--navy)' : 'var(--surface)',
              color: filter === 'all' ? '#fff' : 'var(--ink2)',
              borderColor: filter === 'all' ? 'var(--navy)' : 'var(--border)',
            }}
          >
            {lang === 'sw' ? 'Zote' : 'All'} ({orders.length})
          </button>
          {allStatuses.map(s => {
            const count = orders.filter(o => o.status === s).length
            if (count === 0) return null
            const col = STATUS_COLOR[s]
            return (
              <button key={s} onClick={() => setFilter(s)}
                className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
                style={{
                  background: filter === s ? col.text : col.bg,
                  color: filter === s ? '#fff' : col.text,
                  borderColor: col.border,
                }}
              >
                {tx.status[s]} ({count})
              </button>
            )
          })}
        </div>

        {/* ── List ── */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--border)', borderTopColor: 'var(--gold)' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 gap-4">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl"
              style={{ background: 'var(--navy-light)' }}
            >
              ✂️
            </div>
            <div className="text-center">
              <p className="font-bold text-base" style={{ color: 'var(--navy)' }}>
                {lang === 'sw' ? 'Hakuna oda bado' : 'No orders yet'}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--ink2)' }}>
                {lang === 'sw' ? 'Bonyeza + kuongeza oda mpya' : 'Tap + to add a new order'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => {
              const col = STATUS_COLOR[order.status]
              const days = order.dueDate ? daysUntil(order.dueDate) : null
              const isReady = order.status === 'ready_for_pickup'
              const next = STATUS_NEXT[order.status]
              // Find garment emoji
              const garmentIdx = [...(tx.garments as string[])].indexOf(order.garmentType)
              const emoji = garmentIdx >= 0 ? GARMENT_EMOJI[garmentIdx] : '✂️'

              return (
                <div
                  key={order.id}
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: 'var(--surface)',
                    border: `1px solid ${col.border}`,
                    boxShadow: '0 2px 12px rgba(0,43,91,0.07)',
                  }}
                >
                  {/* Coloured top accent strip */}
                  <div style={{ height: 4, background: col.text, opacity: 0.7 }} />

                  {/* Tappable summary */}
                  <button
                    className="w-full text-left px-4 pt-3 pb-3"
                    onClick={() => setDetailOrder(order)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Garment emoji bubble */}
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
                        style={{ background: col.bg }}
                      >
                        {emoji}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-base leading-tight" style={{ color: 'var(--navy)' }}>
                            {order.customerName}
                          </p>
                          {/* Due date badge */}
                          {days !== null && (
                            <span
                              className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
                              style={{
                                background: days < 0 ? 'var(--red-bg)' : days === 0 ? 'var(--gold-bg)' : 'var(--navy-light)',
                                color: days < 0 ? 'var(--red)' : days === 0 ? 'var(--gold)' : 'var(--navy)',
                              }}
                            >
                              {days < 0 ? `⚠️ ${tx.orders.overdue}` : days === 0 ? (lang === 'sw' ? '📅 Leo' : '📅 Today') : `📅 ${days}d`}
                            </span>
                          )}
                        </div>

                        <p className="text-xs mt-0.5" style={{ color: 'var(--ink2)' }} translate="no">
                          {order.customerPhone}
                        </p>

                        {/* Status chip + garment + balance */}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span
                            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                            style={{ background: col.bg, color: col.text, border: `1px solid ${col.border}` }}
                          >
                            {tx.status[order.status]}
                          </span>
                          <span className="text-xs" style={{ color: 'var(--ink2)' }}>
                            {order.garmentType}
                          </span>
                          {/* Balance badge */}
                          {(() => {
                            const total = parseFloat(order.totalPrice || '0') || 0
                            const advance = parseFloat(order.advancePaid || '0') || 0
                            const bal = total > 0 ? Math.max(0, total - advance) : null
                            if (bal === null) return null
                            return (
                              <span
                                className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full"
                                style={{
                                  background: bal === 0 ? 'var(--green-bg)' : 'var(--gold-bg)',
                                  color: bal === 0 ? 'var(--green)' : 'var(--gold)',
                                  border: `1px solid ${bal === 0 ? 'var(--green)' : 'var(--gold-border)'}`,
                                }}
                                translate="no"
                              >
                                {bal === 0 ? '✓ Amelipa' : `TZS ${bal.toLocaleString()} baki`}
                              </span>
                            )
                          })()}
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Photo thumbnails */}
                  {(order.fabricPhotoUrl || order.sketchPhotoUrl) && (
                    <div className={`px-4 pb-3 grid gap-2 ${order.fabricPhotoUrl && order.sketchPhotoUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {order.fabricPhotoUrl && (
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--ink2)' }}>
                            {lang === 'sw' ? 'Kitambaa' : 'Fabric'}
                          </p>
                          <img src={order.fabricPhotoUrl} alt="Kitambaa"
                            className="w-full h-24 object-cover rounded-xl"
                            style={{ border: `1px solid ${col.border}` }} />
                        </div>
                      )}
                      {order.sketchPhotoUrl && (
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--ink2)' }}>
                            {lang === 'sw' ? 'Mchoro' : 'Sketch'}
                          </p>
                          <img src={order.sketchPhotoUrl} alt="Mchoro"
                            className="w-full h-24 object-cover rounded-xl"
                            style={{ border: `1px solid ${col.border}` }} />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action row */}
                  <div
                    className="flex gap-2 px-4 pb-4"
                    onClick={e => e.stopPropagation()}
                    style={{ borderTop: `1px solid ${col.border}` }}
                  >
                    <div style={{ height: 12 }} className="w-full" />
                  </div>
                  <div
                    className="flex gap-2 px-4 pb-4 -mt-3"
                    onClick={e => e.stopPropagation()}
                  >
                    {next && (
                      <button
                        onClick={() => moveNext(order)}
                        className="flex-1 py-2.5 rounded-xl text-sm font-bold"
                        style={{ background: 'linear-gradient(135deg, #002B5B 0%, #003F80 100%)', color: '#fff' }}
                      >
                        {tx.statusNext[order.status]}
                      </button>
                    )}
                    {isReady && order.smsSent !== 'yes' && (
                      <button
                        onClick={() => sendSMS(order)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold"
                        style={{ background: 'var(--green)', color: '#fff' }}
                      >
                        <MessageSquare size={14} />
                        {tx.orders.smsBtn}
                      </button>
                    )}
                    {isReady && order.smsSent === 'yes' && (
                      <div
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold"
                        style={{ background: 'var(--green-bg)', color: 'var(--green)' }}
                      >
                        <CheckCircle2 size={14} />
                        {tx.orders.smsSent}
                      </div>
                    )}
                    <button
                      onClick={() => deleteOrder(order)}
                      className="p-2.5 rounded-xl"
                      style={{ background: 'var(--bg)', color: 'var(--ink2)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        <div className="h-6" />
      </div>

      {/* Customer details bottom sheet */}
      {detailOrder && (
        <CustomerSheet
          order={detailOrder}
          tx={tx}
          onClose={() => setDetailOrder(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-sm font-semibold shadow-lg z-50 whitespace-nowrap"
          style={{ background: 'var(--ink)', color: '#fff' }}
        >
          {toast}
        </div>
      )}
    </Shell>
  )
}
