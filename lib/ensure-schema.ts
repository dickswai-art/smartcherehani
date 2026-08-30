import { sql } from 'drizzle-orm'
import { db } from '@/db'

const DDL: string[] = [
  `CREATE TABLE IF NOT EXISTS customers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    phone text NOT NULL,
    chest text,
    waist text,
    hips text,
    shoulder text,
    sleeve_length text,
    neck text,
    back_length text,
    front_length text,
    thigh text,
    inseam text,
    notes text,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number text NOT NULL UNIQUE,
    customer_name text NOT NULL,
    customer_phone text NOT NULL,
    customer_id uuid,
    garment_type text NOT NULL,
    description text,
    due_date timestamp,
    status text NOT NULL DEFAULT 'new_order',
    fabric_photo_url text,
    sketch_photo_url text,
    total_price text,
    advance_paid text,
    meas_unit text DEFAULT 'in',
    sms_sent text DEFAULT 'no',
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS activation_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    payer_phone text NOT NULL,
    amount integer NOT NULL DEFAULT 1230,
    used boolean NOT NULL DEFAULT false,
    used_at timestamp,
    device_id text,
    notes text,
    expires_at timestamp NOT NULL,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
]

let ensured = false

export async function ensureSchema(): Promise<void> {
  if (ensured) return
  for (const ddl of DDL) {
    try {
      await db.execute(sql.raw(ddl))
    } catch (e) {
      const detail = (e as Error & { cause?: unknown }).cause
      throw new Error(`DDL FAILED for ${ddl.slice(0, 40)}: ${String(e)} :: CAUSE ${detail ? String(detail) : 'none'}`)
    }
  }
  ensured = true
}
