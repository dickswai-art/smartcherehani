import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { orders } from '@/db/schemas/schema'
import { desc } from 'drizzle-orm'
import { ensureSchema } from '@/lib/ensure-schema'

export async function GET() {
  try {
    await ensureSchema()
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt))
    return NextResponse.json(rows)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSchema()
    const body = await req.json()
    const orderNumber = `MSF-${Date.now().toString().slice(-5)}`
    const [row] = await db
      .insert(orders)
      .values({
        orderNumber,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerId: body.customerId || null,
        garmentType: body.garmentType,
        description: body.description || null,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        status: 'new_order',
        fabricPhotoUrl: body.fabricPhotoUrl || null,
        sketchPhotoUrl: body.sketchPhotoUrl || null,
        totalPrice: body.totalPrice || null,
        advancePaid: body.advancePaid || null,
        measUnit: body.measUnit || 'in',
        smsSent: 'no',
      })
      .returning()
    return NextResponse.json(row)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
