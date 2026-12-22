import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import * as schema from './schema'

const dataDir = path.join(process.cwd(), 'data')
mkdirSync(dataDir, { recursive: true })
const sqlite = new Database(path.join(dataDir, 'app.db'))
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

export const db = drizzle(sqlite, { schema })

export function migrate() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS contact_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, phone TEXT NOT NULL,
      whatsapp TEXT, email TEXT NOT NULL, address TEXT NOT NULL, notice_text TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL,
      image TEXT, button_label TEXT NOT NULL, href TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL,
      badge TEXT, href TEXT, sort_order INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS gallery_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, alt TEXT NOT NULL,
      image TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS booking_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL,
      phone TEXT NOT NULL, service TEXT NOT NULL, location TEXT NOT NULL DEFAULT 'Philadelphia, USA', requested_date TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS login_attempts (
      email TEXT PRIMARY KEY, failures INTEGER NOT NULL DEFAULT 0, window_started_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS menu_prices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_key TEXT NOT NULL CHECK (group_key IN ('massage', 'waxing')),
      name TEXT NOT NULL,
      name_arabic TEXT NOT NULL,
      duration TEXT,
      duration_arabic TEXT,
      price INTEGER NOT NULL CHECK (price >= 0 AND price <= 1000000),
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `)
  const bookingColumns = sqlite.pragma('table_info(booking_requests)') as { name: string }[]
  if (!bookingColumns.some((column) => column.name === 'location')) {
    sqlite.exec("ALTER TABLE booking_requests ADD COLUMN location TEXT NOT NULL DEFAULT 'Philadelphia, USA'")
  }
  const insertSetting = sqlite.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)')
  const defaults: Record<string, string> = {
    site_name: 'Aestheticali Spa',
    gift_url: 'https://aestheticali.glossgenius.com/gift-cards', hero_title: 'Pamper & Indulge Yourself Here',
    hero_kicker: 'Hey, Besties', announcement: 'A little more you-time looks good on you.',
  }
  for (const [key, value] of Object.entries(defaults)) insertSetting.run(key, value)

  const profileCount = (sqlite.prepare('SELECT COUNT(*) AS count FROM contact_profiles').get() as { count: number }).count
  if (!profileCount) {
    sqlite.prepare(`INSERT INTO contact_profiles (label, phone, email, address, notice_text, is_active)
      VALUES (?, ?, ?, ?, ?, 1)`).run('USA', '215.526.1800', 'Aestheticalillc@gmail.com', '4647 Stenton Ave, Philadelphia, PA', 'Please give 48hr turn around')
  }
  const serviceCount = (sqlite.prepare('SELECT COUNT(*) AS count FROM services').get() as { count: number }).count
  if (!serviceCount) {
    const insert = sqlite.prepare('INSERT INTO services (title, description, button_label, href, sort_order) VALUES (?, ?, ?, ?, ?)')
    insert.run('Henna Art', 'Intricate, hand-drawn adornment for your moments worth celebrating.', 'Explore henna', 'https://hayaatidesigns.com/', 0)
    insert.run('Rejuvenate', 'Make space to restore, renew, and feel like yourself again.', 'Book your visit', 'https://aestheticali.glossgenius.com/', 1)
  }
  const galleryCount = (sqlite.prepare('SELECT COUNT(*) AS count FROM gallery_images').get() as { count: number }).count
  if (!galleryCount) {
    const insert = sqlite.prepare('INSERT INTO gallery_images (title, alt, image, sort_order) VALUES (?, ?, ?, ?)')
    insert.run('A slower kind of care', 'A therapist giving a relaxing shoulder massage in a sunlit spa room', '/images/spa-massage.png', 0)
    insert.run('A moment to restore', 'A licensed esthetician providing a gentle facial treatment', '/images/spa-facial.png', 1)
    insert.run('Your room to exhale', 'A peaceful spa treatment room with soft daylight and fresh towels', '/images/spa-room.png', 2)
  }
  const offerCount = (sqlite.prepare('SELECT COUNT(*) AS count FROM offers').get() as { count: number }).count
  if (!offerCount) {
    const insert = sqlite.prepare('INSERT INTO offers (title, description, badge, href, sort_order) VALUES (?, ?, ?, ?, ?)')
    insert.run('Skin Care', 'Subscribe, give a gift, or purchase skin care.', 'Call to place order', null, 0)
    insert.run('Subscription', 'A little ritual, delivered regularly.', 'Coming soon', null, 1)
    insert.run('Gift Cards', 'Give someone you love a moment to exhale.', null, 'https://aestheticali.glossgenius.com/gift-cards', 2)
  }
  const priceCount = (sqlite.prepare('SELECT COUNT(*) AS count FROM menu_prices').get() as { count: number }).count
  if (!priceCount) {
    const insert = sqlite.prepare(`INSERT INTO menu_prices (group_key, name, name_arabic, duration, duration_arabic, price, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)`)
    const prices = [
      ['massage', 'Full Body', 'مساج الجسم بالكامل', '60 min', '٦٠ دقيقة', 1200, 0],
      ['massage', 'Back', 'مساج الظهر', '30 min', '٣٠ دقيقة', 700, 1],
      ['massage', 'Headache Relief', 'تخفيف الصداع', '30 min', '٣٠ دقيقة', 650, 2],
      ['massage', 'Pain Relief', 'تخفيف الألم', '60 min', '٦٠ دقيقة', 1500, 3],
      ['massage', 'Reflexology', 'ريفلكسولوجي', '30 min', '٣٠ دقيقة', 650, 4],
      ['waxing', 'Full Leg', 'الساق بالكامل', null, null, 600, 0],
      ['waxing', 'Half Leg', 'نصف الساق', null, null, 350, 1],
      ['waxing', 'Arms', 'الذراعان', null, null, 400, 2],
      ['waxing', 'Underarms', 'الإبطان', null, null, 200, 3],
      ['waxing', 'Mustache', 'الشارب', null, null, 100, 4],
      ['waxing', 'Back', 'الظهر', null, null, 400, 5],
      ['waxing', 'Signature Silky Smooth', 'سيغنتشر سيلكي سموز', null, null, 1000, 6],
    ] as const
    for (const price of prices) insert.run(...price)
  }
}

migrate()
