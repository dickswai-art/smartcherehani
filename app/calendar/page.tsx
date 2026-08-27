'use client'
import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { Shell } from '@/components/Shell'
import { CalendarDays, AlertTriangle, Clock, CheckCircle2, Download } from 'lucide-react'

interface Order {
  id: string
  orderNumber: string
  customerName: string
  garmentType: string
  status: string
  dueDate: string | null
}

function daysDiff(dateStr: string) {
  return Math.ceil(
    (new Date(dateStr).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000
  )
}

export default function CalendarPage() {
  const { lang } = useAppStore()
  const tx = t[lang]
  const cal = tx.calendar
  const bk = tx.backup

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [backing, setBacking] = useState(false)
  const [backupDone, setBackupDone] = useState(false)
  const [lastBackup, setLastBackup] = useState<string | null>(null)

  // Load last backup timestamp from localStorage
  useEffect(() => {
    setLastBackup(localStorage.getItem('msufini-last-backup'))
    // Auto-backup every 7 days
    const last = localStorage.getItem('msufini-last-backup')
    if (last) {
      const diff = (Date.now() - new Date(last).getTime()) / (1000 * 60 * 60 * 24)
      if (diff >= 7) doBackup(true)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const load = useCallback(async () => {
    const res = await fetch('/api/orders')
    const data = await res.json()
    const withDates = (Array.isArray(data) ? data : []).filter((o: Order) => o.dueDate)
    withDates.sort((a: Order, b: Order) =>
      new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()
    )
    setOrders(withDates)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const doBackup = async (silent = false) => {
    if (!silent) setBacking(true)
    try {
      // Download backup JSON file
      const res = await fetch('/api/backup')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `msufini-backup-${new Date().toISOString().slice(0, 10)}.json`
      if (!silent) {
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      }
      URL.revokeObjectURL(url)
      const now = new Date().toISOString()
      localStorage.setItem('msufini-last-backup', now)
      setLastBackup(now)
      if (!silent) {
        setBackupDone(true)
        setTimeout(() => setBackupDone(false), 3000)
      }
    } finally {
      if (!silent) setBacking(false)
    }
  }

  const grouped = orders.reduce<Record<string, Order[]>>((acc, o) => {
    const month = new Date(o.dueDate!).toLocaleDateString(
      lang === 'sw' ? 'sw-TZ' : 'en-GB',
      { month: 'long', year: 'numeric' }
    )
    ;(acc[month] = acc[month] || []).push(o)
    return acc
  }, {})

  return (
    <Shell>
      <div className="max-w-lg mx-auto px-4 pt-4">
        <h1 className="text-lg font-semibold mb-4" style={{ color: 'var(--ink)' }}>
          {cal.title}
        </h1>

        {/* Backup card */}
        <div
          className="rounded-xl p-4 mb-5"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--gold)' }}>
            {bk.title}
          </p>
          <p className="text-xs mb-3" style={{ color: 'var(--ink2)' }}>
            {bk.desc}
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs" style={{ color: 'var(--ink2)' }}>
              {bk.lastBackup}:{' '}
              <span className="font-medium" style={{ color: 'var(--ink)' }} translate="no">
                {lastBackup ? new Date(lastBackup).toLocaleDateString() : bk.never}
              </span>
            </p>
            <button
              onClick={() => doBackup()}
              disabled={backing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
              style={{ background: backupDone ? 'var(--green)' : 'var(--ink)', color: '#fff' }}
            >
              {backupDone ? (
                <><CheckCircle2 size={13} />{bk.done}</>
              ) : (
                <><Download size={13} />{backing ? bk.doing : bk.doBackup}</>
              )}
            </button>
          </div>
        </div>

        {/* Calendar */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-7 h-7 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--border)', borderTopColor: 'var(--gold)' }} />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <CalendarDays size={36} className="mx-auto mb-3" style={{ color: 'var(--border)' }} />
            <p className="text-sm" style={{ color: 'var(--ink2)' }}>{cal.empty}</p>
          </div>
        ) : (
          <div className="space-y-5">
            {Object.entries(grouped).map(([month, monthOrders]) => (
              <div key={month}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--ink2)' }}>
                  {month}
                </p>
                <div className="space-y-2">
                  {monthOrders.map((order) => {
                    const days = daysDiff(order.dueDate!)
                    const done = order.status === 'ready_for_pickup'
                    let Icon = CalendarDays
                    let bg = 'var(--surface)'
                    let bdr = 'var(--border)'
                    let clr = 'var(--ink2)'

                    if (done) { Icon = CheckCircle2; bg = 'var(--green-bg)'; bdr = 'var(--green)'; clr = 'var(--green)' }
                    else if (days < 0) { Icon = AlertTriangle; bg = 'var(--red-bg)'; bdr = 'var(--red)'; clr = 'var(--red)' }
                    else if (days === 0) { Icon = Clock; bg = 'var(--gold-bg)'; bdr = 'var(--gold)'; clr = 'var(--gold)' }
                    else if (days <= 2) { Icon = Clock; bg = 'var(--gold-bg)'; bdr = 'var(--gold)'; clr = 'var(--gold)' }

                    const dateLabel = done
                      ? tx.status.ready_for_pickup
                      : days < 0
                      ? cal.overdue
                      : days === 0
                      ? cal.today
                      : days === 1
                      ? cal.tomorrow
                      : `${days} ${cal.daysLeft}`

                    return (
                      <div
                        key={order.id}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl"
                        style={{ background: bg, border: `1px solid ${bdr}` }}
                      >
                        <Icon size={18} style={{ color: clr, flexShrink: 0 }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--ink)' }}>
                            {order.customerName}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--ink2)' }}>
                            {order.garmentType}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-semibold" style={{ color: clr }}>{dateLabel}</p>
                          <p className="text-xs" style={{ color: 'var(--ink2)' }}>
                            {new Date(order.dueDate!).toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', {
                              day: 'numeric', month: 'short'
                            })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="h-4" />
      </div>
    </Shell>
  )
}
