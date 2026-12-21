import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
})

export const contactProfiles = sqliteTable('contact_profiles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  label: text('label').notNull(),
  phone: text('phone').notNull(),
  whatsapp: text('whatsapp'),
  email: text('email').notNull(),
  address: text('address').notNull(),
  noticeText: text('notice_text').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
})

export const services = sqliteTable('services', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  image: text('image'),
  buttonLabel: text('button_label').notNull(),
  href: text('href').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
})

export const offers = sqliteTable('offers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  badge: text('badge'),
  href: text('href'),
  sortOrder: integer('sort_order').notNull().default(0),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
})

export const galleryImages = sqliteTable('gallery_images', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  alt: text('alt').notNull(),
  image: text('image').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const bookingRequests = sqliteTable('booking_requests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  service: text('service').notNull(),
  location: text('location').notNull().default('Philadelphia, USA'),
  requestedDate: text('requested_date').notNull(),
  message: text('message').notNull().default(''),
  status: text('status').notNull().default('new'),
  createdAt: text('created_at').notNull(),
})

export const adminUsers = sqliteTable('admin_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
})

export const loginAttempts = sqliteTable('login_attempts', {
  email: text('email').primaryKey(),
  failures: integer('failures').notNull().default(0),
  windowStartedAt: integer('window_started_at').notNull(),
})

export const menuPrices = sqliteTable('menu_prices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  groupKey: text('group_key').notNull(),
  name: text('name').notNull(),
  nameArabic: text('name_arabic').notNull(),
  duration: text('duration'),
  durationArabic: text('duration_arabic'),
  price: integer('price').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
})
