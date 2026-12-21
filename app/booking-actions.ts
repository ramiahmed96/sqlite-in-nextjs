'use server'

import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { bookingRequests, services } from '@/lib/schema'

const bookingSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(5).max(30),
  service: z.string().trim().min(2).max(100),
  location: z.enum(['Philadelphia, USA', 'Cairo, Egypt']),
  requestedDate: z.string().max(10),
  message: z.string().trim().max(1000),
})

export async function submitBookingRequest(formData: FormData) {
  if (typeof formData.get('website') === 'string' && formData.get('website')) {
    redirect('/?booking=sent#booking')
  }

  const parsed = bookingSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    service: formData.get('service'),
    location: formData.get('location'),
    requestedDate: formData.get('requestedDate'),
    message: formData.get('message') ?? '',
  })

  if (!parsed.success) redirect('/?booking=invalid#booking')

  const activeServices = db.select({ title: services.title }).from(services).where(eq(services.active, true)).all()
  if (!activeServices.some((service) => service.title === parsed.data.service)) redirect('/?booking=invalid#booking')

  if (parsed.data.requestedDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed.data.requestedDate)) redirect('/?booking=invalid#booking')
    const date = new Date(`${parsed.data.requestedDate}T00:00:00.000Z`)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== parsed.data.requestedDate) {
      redirect('/?booking=invalid#booking')
    }
  }

  db.insert(bookingRequests).values({
    ...parsed.data,
    status: 'new',
    createdAt: new Date().toISOString(),
  }).run()

  redirect('/?booking=sent#booking')
}
