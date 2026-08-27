import { pgTable, text, timestamp, uuid, pgEnum, boolean, integer } from 'drizzle-orm/pg-core'

export const orderStatusEnum = pgEnum('order_status', [
  'new_order',
  'cutting',
  'sewing',
  'fitting',
  'ready_for_pickup',
])

export const customers = pgTable('customers', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  // Measurements stored as simple text fields (cm)
  chest: text('chest'),
  waist: text('waist'),
  hips: text('hips'),
  shoulder: text('shoulder'),
  sleeveLength: text('sleeve_length'),
  neck: text('neck'),
  backLength: text('back_length'),
  frontLength: text('front_length'),
  thigh: text('thigh'),
  inseam: text('inseam'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderNumber: text('order_number').notNull().unique(),
  // Customer details snapshot (so we don't need joins for display)
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerId: uuid('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  // Garment info
  garmentType: text('garment_type').notNull(),
  description: text('description'),
  // Dates
  dueDate: timestamp('due_date'),
  status: orderStatusEnum('status').default('new_order').notNull(),
  // Photos
  fabricPhotoUrl: text('fabric_photo_url'),
  sketchPhotoUrl: text('sketch_photo_url'),
  // Payment
  totalPrice: text('total_price'),
  advancePaid: text('advance_paid'),
  // Measurement unit preference for this order
  measUnit: text('meas_unit').default('in'),
  // Notification
  smsSent: text('sms_sent').default('no'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// ── Activation codes table ──────────────────────────────────────
export const activationCodes = pgTable('activation_codes', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  // Who paid
  payerPhone: text('payer_phone').notNull(),
  amount: integer('amount').notNull().default(1230),
  // Status
  used: boolean('used').notNull().default(false),
  usedAt: timestamp('used_at'),
  // Device fingerprint that activated it (browser-generated ID)
  deviceId: text('device_id'),
  // Notes (optional, for admin)
  notes: text('notes'),
  // Expiry: code must be used within 7 days of creation
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
