import { NextResponse } from 'next/server'
import { db } from '@/db'
import { orders } from '@/db/schemas/schema'
import { customers } from '@/db/schemas/schema'

// Returns all data as a JSON backup payload
export async function GET() {
  try {
    const [allOrders, allCustomers] = await Promise.all([
      db.select().from(orders),
      db.select().from(customers),
    ])

    const backup = {
      exportedAt: new Date().toISOString(),
      version: '1',
      customers: allCustomers,
      orders: allOrders,
    }

    return new NextResponse(JSON.stringify(backup, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="msufini-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
