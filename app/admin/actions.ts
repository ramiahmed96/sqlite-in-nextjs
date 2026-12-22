'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { db } from '@/lib/db'
import { adminUsers, bookingRequests, contactProfiles, galleryImages, loginAttempts, menuPrices, services, settings } from '@/lib/schema'
import { siteCopyFields } from '@/lib/site-copy'

const cookieName = 'aestheticali_session'
const secret = () => {
  const value = process.env.SESSION_SECRET
  if (!value || value.length < 32) throw new Error('SESSION_SECRET must be set to at least 32 characters.')
  return new TextEncoder().encode(value)
}

export async function isAdmin() {
  try {
    const token = (await cookies()).get(cookieName)?.value
    if (!token) return false
    const { payload } = await jwtVerify(token, secret())
    return payload.role === 'owner' && typeof payload.sub === 'string'
  } catch {
    return false
  }
}

export async function login(formData: FormData) {
  const parsed = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) }).safeParse({
    email: formData.get('email'), password: formData.get('password'),
  })
  if (!parsed.success) redirect('/admin?error=invalid')
  const email = parsed.data.email.toLowerCase()
  const now = Math.floor(Date.now() / 1000)
  const attempt = db.select().from(loginAttempts).where(eq(loginAttempts.email, email)).get()
  if (attempt && now - attempt.windowStartedAt < 900 && attempt.failures >= 5) redirect('/admin?error=invalid')
  const user = db.select().from(adminUsers).where(eq(adminUsers.email, email)).get()
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    const inWindow = attempt && now - attempt.windowStartedAt < 900
    const failures = inWindow ? attempt.failures + 1 : 1
    const windowStartedAt = inWindow ? attempt.windowStartedAt : now
    db.insert(loginAttempts).values({ email, failures, windowStartedAt }).onConflictDoUpdate({ target: loginAttempts.email, set: { failures, windowStartedAt } }).run()
    redirect('/admin?error=invalid')
  }
  db.delete(loginAttempts).where(eq(loginAttempts.email, email)).run()
  const token = await new SignJWT({ role: 'owner' }).setProtectedHeader({ alg: 'HS256' }).setSubject(String(user.id)).setIssuedAt().setExpirationTime('8h').sign(secret())
  ;(await cookies()).set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 8 * 60 * 60 })
  redirect('/admin')
}

export async function logout() {
  ;(await cookies()).delete(cookieName)
  redirect('/admin')
}

export async function activateProfile(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id) || id < 1) return
  db.transaction((tx) => {
    tx.update(contactProfiles).set({ isActive: false }).run()
    tx.update(contactProfiles).set({ isActive: true }).where(eq(contactProfiles.id, id)).run()
  })
  revalidatePath('/')
  revalidatePath('/admin')
}

export async function updateSettings(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const updates = siteCopyFields.map(({ key }) => {
    const rawValue = formData.get(key)
    if (typeof rawValue !== 'string') return null
    const value = rawValue.trim()
    if (!value || value.length > 1200 || (key === 'hero_title' && value.length < 4)) return null
    return { key, value }
  })
  if (updates.some((update) => update === null)) return
  for (const update of updates) {
    if (!update) continue
    db.insert(settings).values({ key: update.key, value: update.value }).onConflictDoUpdate({ target: settings.key, set: { value: update.value } }).run()
  }
  revalidatePath('/')
  revalidatePath('/admin')
}

export async function addContactProfile(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const parsed = z.object({ label: z.string().trim().min(2).max(40), phone: z.string().trim().min(5).max(30), whatsapp: z.string().trim().max(30).optional(), email: z.string().email().max(254), address: z.string().trim().min(5).max(250), noticeText: z.string().trim().max(200) }).safeParse({
    label: formData.get('label'), phone: formData.get('phone'), whatsapp: formData.get('whatsapp') || undefined,
    email: formData.get('email'), address: formData.get('address'), noticeText: formData.get('noticeText'),
  })
  if (!parsed.success) return
  db.insert(contactProfiles).values({ ...parsed.data, isActive: false }).run()
  revalidatePath('/admin')
}

export async function addService(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const parsed = z.object({ title: z.string().trim().min(2).max(80), description: z.string().trim().min(5).max(240), buttonLabel: z.string().trim().min(2).max(40), href: z.string().url().max(500) }).safeParse({
    title: formData.get('title'), description: formData.get('description'), buttonLabel: formData.get('buttonLabel'), href: formData.get('href'),
  })
  if (!parsed.success) return
  const maxOrder = db.select({ sortOrder: services.sortOrder }).from(services).all().reduce((max, service) => Math.max(max, service.sortOrder), -1)
  db.insert(services).values({ ...parsed.data, sortOrder: maxOrder + 1, active: true }).run()
  revalidatePath('/')
  revalidatePath('/admin')
}

export async function toggleService(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const id = Number(formData.get('id'))
  const active = formData.get('active') === 'true'
  if (!Number.isInteger(id) || id < 1) return
  db.update(services).set({ active }).where(eq(services.id, id)).run()
  revalidatePath('/')
  revalidatePath('/admin')
}

export async function updateGalleryImage(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const id = Number(formData.get('id'))
  if (!Number.isInteger(id) || id < 1) return
  const parsed = z.object({
    title: z.string().trim().min(2).max(80),
    alt: z.string().trim().min(5).max(240),
  }).safeParse({ title: formData.get('title'), alt: formData.get('alt') })
  if (!parsed.success) return

  const image = formData.get('image')
  let imageData: string | undefined
  if (image instanceof File && image.size > 0) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(image.type) || image.size > 2 * 1024 * 1024) return
    imageData = `data:${image.type};base64,${Buffer.from(await image.arrayBuffer()).toString('base64')}`
  } else if (image && typeof image !== 'string') {
    return
  }

  db.update(galleryImages).set({ ...parsed.data, ...(imageData ? { image: imageData } : {}) }).where(eq(galleryImages.id, id)).run()
  revalidatePath('/')
  revalidatePath('/admin')
}

export async function updateMenuPrice(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const parsed = z.object({
    id: z.coerce.number().int().positive(),
    price: z.coerce.number().int().min(0).max(1_000_000),
  }).safeParse({
    id: formData.get('id'),
    price: formData.get('price'),
  })
  if (!parsed.success) return
  const result = db.update(menuPrices).set({ price: parsed.data.price }).where(eq(menuPrices.id, parsed.data.id)).run()
  if (!result.changes) return
  revalidatePath('/')
  revalidatePath('/admin')
  redirect('/admin?priceSaved=1#price-management')
}

export async function updateBookingStatus(formData: FormData) {
  if (!(await isAdmin())) redirect('/admin')
  const id = Number(formData.get('id'))
  const status = formData.get('status')
  if (!Number.isInteger(id) || id < 1 || !['new', 'contacted', 'confirmed', 'closed'].includes(String(status))) return
  db.update(bookingRequests).set({ status: String(status) }).where(eq(bookingRequests.id, id)).run()
  revalidatePath('/admin')
}
