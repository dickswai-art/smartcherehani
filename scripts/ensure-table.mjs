import { createRequire } from 'module'
import 'dotenv/config'

const require = createRequire(import.meta.url)
const postgres = require('postgres')

const url = process.env.DATABASE_URL
if (!url) { console.error('DATABASE_URL not set'); process.exit(1) }

const sql = postgres(url, { max: 1 })

async function main() {
  const tables = await sql`select table_name from information_schema.tables where table_schema='public'`
  console.log('Tables:', tables.map(t => t.table_name).join(', '))

  await sql`
    CREATE TABLE IF NOT EXISTS activation_codes (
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
    )
  `
  console.log('activation_codes ensured OK')

  // Verify
  const codes = await sql`select count(*) as c from activation_codes`
  console.log('activation_codes count:', codes[0].c)

  await sql.end()
}

main().catch(e => { console.error('ERROR:', e.message); process.exit(1) })
