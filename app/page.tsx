import Image from 'next/image'
import { asc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { contactProfiles, offers, services, settings } from '@/lib/schema'

export const dynamic = 'force-dynamic'

function setting(key: string, fallback: string) {
  return db.select({ value: settings.value }).from(settings).where(eq(settings.key, key)).get()?.value ?? fallback
}

export default function Home() {
  const contact = db.select().from(contactProfiles).where(eq(contactProfiles.isActive, true)).get() ?? db.select().from(contactProfiles).get()
  const serviceList = db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sortOrder)).all()
  const offerList = db.select().from(offers).where(eq(offers.active, true)).orderBy(asc(offers.sortOrder)).all()
  const booking = setting('booking_url', 'https://aestheticali.glossgenius.com/')
  const siteName = setting('site_name', 'Aestheticali Spa')
  const phone = contact?.phone ?? '215.526.1800'
  const address = contact?.address ?? '4647 Stenton Ave, Philadelphia, PA'
  const localBusiness = {
    '@context': 'https://schema.org', '@type': 'DaySpa', name: siteName,
    telephone: phone, email: contact?.email ?? 'Aestheticalillc@gmail.com',
    address: { '@type': 'PostalAddress', streetAddress: address, addressLocality: 'Philadelphia', addressRegion: 'PA', addressCountry: 'US' },
    url: booking,
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, '\\u003c') }} />
      <div className="announcement"><span>{setting('announcement', 'A little more you-time looks good on you.')}</span><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>Call us · {phone}</a></div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label={`${siteName} home`}><span className="brand-mark">A</span><span>AESTHETICALI<small>SPA · PHILADELPHIA</small></span></a>
        <nav aria-label="Main navigation"><a href="#philosophy">Our story</a><a href="#services">Services</a><a href="#treats">Gift & glow</a><a href="#contact">Visit us</a></nav>
        <a className="button button-dark header-book" href={booking} target="_blank" rel="noreferrer">Book an appointment <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy"><p className="eyebrow">YOUR NEIGHBORHOOD HIDEAWAY · PHILADELPHIA, PA</p><h1><span className="script">Hey, Besties.</span><br />{setting('hero_title', 'Pamper & Indulge Yourself Here')}</h1><p className="hero-intro">Your moment to exhale, reconnect, and leave feeling a little more like you.</p><a className="button button-dark" href={booking} target="_blank" rel="noreferrer">Find your feel-good <span aria-hidden="true">↗</span></a><div className="hero-note"><span className="tiny-flower">✿</span><span>Come as you are.<br />Leave a little lighter.</span></div></div>
        <div className="hero-visual"><Image src="/aestheticali-hero.png" alt="A calming, sunlit treatment room at Aestheticali Spa" fill priority sizes="(max-width: 800px) 100vw, 55vw" className="hero-image"/><div className="image-caption"><span>MAKE ROOM FOR YOU</span><span>01 — 04</span></div><div className="hero-stamp">A little<br/><i>me time</i><br/>goes a long way</div></div>
      </section>
      <div className="marquee" aria-label="Pamper, indulge, rejuvenate, besties"><div>PAMPER <b>✳</b> INDULGE <b>✳</b> REJUVENATE <b>✳</b> BESTIES <b>✳</b> PAMPER <b>✳</b> INDULGE <b>✳</b> REJUVENATE <b>✳</b> BESTIES <b>✳</b></div></div>

      <section className="philosophy section-wrap" id="philosophy"><div className="section-label"><span>THE HEART OF IT</span><span>01 / OUR PHILOSOPHY</span></div><div className="philosophy-grid"><h2>Care that feels<br/><em>like a deep breath.</em></h2><div><p>Aestheticali Spa is dedicated to giving our Besties quality and luxury services. As a full-service spa, rejuvenation is the goal: a balanced, harmonious, and relaxing space where you can truly let go.</p><p>From spa treatments and waxing to massages and henna, we always strive to leave you feeling pleased, restored, and very much yourself.</p><a className="text-link" href="#services">Get to know our services <span aria-hidden="true">→</span></a></div></div></section>

      <section className="services-section" id="services"><div className="section-wrap"><div className="section-label"><span>YOUR NEXT LITTLE RITUAL</span><span>02 / THE GOOD STUFF</span></div><div className="section-heading"><div><p className="eyebrow">A LITTLE SOMETHING FOR EVERY YOU</p><h2>Find your <em>feel-good.</em></h2></div><p>We have a variety of services to ensure your wellness. Choose what you&apos;re looking to book and let us take it from there.</p></div><div className="service-grid">{serviceList.map((service, index) => <article className={`service-card service-card-${index % 2}`} key={service.id}><div className="service-card-top"><span>0{index + 1}</span><span>✳</span></div><div className="service-card-copy"><p className="eyebrow">AESTHETICALI FAVORITE</p><h3>{service.title}</h3><p>{service.description}</p><a className="text-link" href={service.href} target="_blank" rel="noreferrer">{service.buttonLabel} <span aria-hidden="true">↗</span></a></div></article>)}</div><p className="service-footnote">PLEASE SELECT THE SERVICE YOU&apos;RE LOOKING TO BOOK</p></div></section>

      <section className="treats section-wrap" id="treats"><div className="section-label"><span>PASS THE GOOD FEELING ON</span><span>03 / LITTLE TREATS</span></div><div className="section-heading"><div><p className="eyebrow">FOR YOU OR YOUR FAVORITE HUMAN</p><h2>Give a little <em>glow.</em></h2></div><p>Never miss the opportunity to pamper yourself or others.</p></div><div className="offer-grid">{offerList.map((offer, index) => <article className="offer-card" key={offer.id}><span className="offer-number">0{index + 1}</span>{offer.badge && <span className="offer-badge">{offer.badge}</span>}<h3>{offer.title}</h3><p>{offer.description}</p>{offer.href ? <a href={offer.href} target="_blank" rel="noreferrer" className="text-link">Treat somebody <span aria-hidden="true">↗</span></a> : <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="text-link">Call to place an order <span aria-hidden="true">→</span></a>}</article>)}</div></section>

      <section className="closing"><span className="closing-flower">✿</span><p className="eyebrow">YOUR SOFT PLACE TO LAND</p><h2>We hope to see<br/><em>you soon, Bestie.</em></h2><a className="button button-light" href={booking} target="_blank" rel="noreferrer">Save a little time for you <span aria-hidden="true">↗</span></a></section>
      <footer id="contact" className="footer"><div className="footer-main"><div><a className="brand footer-brand" href="#home"><span className="brand-mark">A</span><span>AESTHETICALI<small>SPA · PHILADELPHIA</small></span></a><p className="footer-tagline">A little care goes a long way.</p></div><div className="footer-detail"><p className="eyebrow">COME SAY HI</p><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a><a href={`mailto:${contact?.email ?? 'Aestheticalillc@gmail.com'}`}>{contact?.email ?? 'Aestheticalillc@gmail.com'}</a></div><div className="footer-detail"><p className="eyebrow">FIND YOUR WAY</p><a href={`https://maps.google.com/?q=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer">{address} <span aria-hidden="true">↗</span></a><p>{contact?.noticeText ?? 'Please give 48hr turn around'}</p></div><div className="footer-detail"><p className="eyebrow">MAKE IT A DATE</p><a href={booking} target="_blank" rel="noreferrer">Book an appointment ↗</a><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Aestheticali Spa. Made with care.</span><a href="/admin">Owner login</a><span>Philadelphia, PA</span></div></footer>
    </main>
  )
}
