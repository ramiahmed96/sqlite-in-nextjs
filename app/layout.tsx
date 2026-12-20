import { Analytics } from '@vercel/analytics/next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const cormorant = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-cormorant', weight: ['400', '500', '600'], style: ['normal', 'italic'], display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })

export const metadata: Metadata = {
  title: 'Aestheticali Spa | Your Philadelphia Spa Escape',
  description: 'Aestheticali Spa is your Philadelphia neighborhood hideaway for spa treatments, rejuvenation, waxing, massage, and henna. Come as you are, Bestie.',
  openGraph: { title: 'Aestheticali Spa | Your Philadelphia Spa Escape', description: 'A little care goes a long way. Find your feel-good at Aestheticali Spa in Philadelphia.', type: 'website', images: ['/aestheticali-hero.png'] },
  icons: { icon: '/icon.svg', apple: '/apple-icon.png' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#f8f4ee', width: 'device-width', initialScale: 1, userScalable: true }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${cormorant.variable} ${dmSans.variable} antialiased`}>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}

