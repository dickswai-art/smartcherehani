import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { orders } from '@/db/schemas/schema'
import { eq } from 'drizzle-orm'

// Mock Africa's Talking SMS
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const [order] = await db.select().from(orders).where(eq(orders.id, id))
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const msg = `Habari ${order.customerName}, nguo yako ipo tayari. Karibu kuchukua - Msufini Tailors.`
    // In production: call Africa's Talking API here
    console.log(`[SMS] To: ${order.customerPhone} | ${msg}`)

    const [updated] = await db
      .update(orders)
      .set({ smsSent: 'yes', updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning()

    return NextResponse.json({ ok: true, message: msg, order: updated })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
