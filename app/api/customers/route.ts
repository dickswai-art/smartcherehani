import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { customers } from '@/db/schemas/schema'
import { ilike, or } from 'drizzle-orm'
import { ensureSchema } from '@/lib/ensure-schema'

export async function GET(req: NextRequest) {
  try {
    await ensureSchema()
    const q = req.nextUrl.searchParams.get('q') || ''
    let rows
    if (q.trim()) {
      rows = await db
        .select()
        .from(customers)
        .where(or(ilike(customers.name, `%${q}%`), ilike(customers.phone, `%${q}%`)))
        .limit(20)
    } else {
      rows = await db.select().from(customers).orderBy(customers.name).limit(50)
    }
    return NextResponse.json(rows)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSchema()
    const body = await req.json()
    const [row] = await db
      .insert(customers)
      .values({
        name: body.name,
        phone: body.phone,
        chest: body.chest || null,
        waist: body.waist || null,
        hips: body.hips || null,
        shoulder: body.shoulder || null,
        sleeveLength: body.sleeveLength || null,
        neck: body.neck || null,
        backLength: body.backLength || null,
        frontLength: body.frontLength || null,
        thigh: body.thigh || null,
        inseam: body.inseam || null,
        notes: body.notes || null,
      })
      .returning()
    return NextResponse.json(row)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
