import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { activationCodes } from '@/db/schemas/schema'
import { eq, desc } from 'drizzle-orm'
import { ensureSchema } from '@/lib/ensure-schema'

// Secret admin password — stored only on server
const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'SC-ADMIN-2024'

// Generate a secure, unique code: SC-XXXX-XXXX
function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I confusion
  const rand = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  // Add timestamp fragment (base36, last 4 chars) for guaranteed uniqueness
  const ts = Date.now().toString(36).toUpperCase().slice(-4)
  return `SC-${rand(4)}-${ts}${rand(2)}`
}

// GET /api/codes — list all codes (admin only)
export async function GET(req: NextRequest) {
  const pass = req.headers.get('x-admin-pass')
  if (pass !== ADMIN_PASS) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    await ensureSchema()
    const rows = await db.select().from(activationCodes).orderBy(desc(activationCodes.createdAt))
    return NextResponse.json(rows)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}

// POST /api/codes — create a new code (admin only)
export async function POST(req: NextRequest) {
  const pass = req.headers.get('x-admin-pass')
  if (pass !== ADMIN_PASS) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    await ensureSchema()
    const body = await req.json()
    const { payerPhone, amount, notes } = body
    if (!payerPhone) return NextResponse.json({ error: 'payerPhone required' }, { status: 400 })

    // Code expires in 7 days
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    const code = generateCode()
    const [row] = await db.insert(activationCodes).values({
      code,
      payerPhone,
      amount: amount || 1230,
      notes: notes || null,
      expiresAt,
    }).returning()

    return NextResponse.json(row)
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
