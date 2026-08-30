import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { activationCodes } from '@/db/schemas/schema'
import { eq } from 'drizzle-orm'
import { ensureSchema } from '@/lib/ensure-schema'

// POST /api/codes/activate — validate & redeem a code
export async function POST(req: NextRequest) {
  try {
    await ensureSchema()
    const body = await req.json()
    const { code, deviceId } = body

    if (!code || !deviceId) {
      return NextResponse.json({ error: 'missing_fields' }, { status: 400 })
    }

    const normalized = (code as string).trim().toUpperCase()

    // Find code in DB
    const [row] = await db.select().from(activationCodes).where(eq(activationCodes.code, normalized))

    if (!row) {
      return NextResponse.json({ error: 'invalid_code' }, { status: 404 })
    }

    if (row.used) {
      return NextResponse.json({ error: 'already_used', usedAt: row.usedAt }, { status: 409 })
    }

    if (new Date(row.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'code_expired' }, { status: 410 })
    }

    // Mark as used
    await db.update(activationCodes)
      .set({ used: true, usedAt: new Date(), deviceId })
      .where(eq(activationCodes.id, row.id))

    return NextResponse.json({ success: true, amount: row.amount, payerPhone: row.payerPhone })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
