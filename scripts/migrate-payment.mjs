import postgres from 'postgres'

const sql = postgres(process.env.DATABASE_URL)
try {
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_price text`
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS advance_paid text`
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS meas_unit text DEFAULT 'in'`
  console.log('Migration OK')
} catch (e) {
  console.error('Migration error:', e.message)
} finally {
  await sql.end()
}
