import Image from 'next/image'
import { asc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { contactProfiles, galleryImages, menuPrices, offers, services, settings } from '@/lib/schema'
import { submitBookingRequest } from './booking-actions'
import { PricingSection } from '@/components/pricing-section'

export const dynamic = 'force-dynamic'

const bookingLocations = [
  {
    value: 'Philadelphia, USA',
    city: 'Philadelphia',
    cityArabic: 'فيلادلفيا',
    region: 'Pennsylvania · United States',
    regionArabic: 'بنسلفانيا · الولايات المتحدة',
    image: '/images/philadelphia-location.png',
    alt: 'Illustrative sunlit residential avenue in Philadelphia',
  },
  {
    value: 'Cairo, Egypt',
    city: 'Cairo',
    cityArabic: 'القاهرة',
    region: 'Egypt',
    regionArabic: 'مصر',
    image: '/images/cairo-location.png',
    alt: 'Illustrative view across Cairo toward the Nile',
  },
] as const

function setting(key: string, fallback: string) {
  return db.select({ value: settings.value }).from(settings).where(eq(settings.key, key)).get()?.value ?? fallback
}

export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string; booking?: string; service?: string; location?: string }> }) {
  const params = await searchParams
  const isArabic = params.lang === 'ar'
  const profiles = db.select().from(contactProfiles).orderBy(asc(contactProfiles.id)).all()
  const contact = profiles.find((profile) => profile.isActive) ?? profiles[0]
  const usaContact = profiles.find((profile) => /usa|united states|philadelphia/i.test(`${profile.label} ${profile.address}`))
  const serviceList = db.select().from(services).where(eq(services.active, true)).orderBy(asc(services.sortOrder)).all()
  const offerList = db.select().from(offers).where(eq(offers.active, true)).orderBy(asc(offers.sortOrder)).all()
  const priceList = db.select().from(menuPrices).orderBy(asc(menuPrices.groupKey), asc(menuPrices.sortOrder)).all()
  const galleryList = db.select().from(galleryImages).orderBy(asc(galleryImages.sortOrder)).all()
  const siteName = setting('site_name', 'Aestheticali Spa')
  const phone = contact?.phone ?? '215.526.1800'
  const address = contact?.address ?? '4647 Stenton Ave, Philadelphia, PA'
  const usaAddress = usaContact?.address ?? '4647 Stenton Ave, Philadelphia, PA'
  const localBusiness = {
    '@context': 'https://schema.org', '@type': 'DaySpa', name: siteName,
    telephone: usaContact?.phone ?? phone, email: usaContact?.email ?? contact?.email ?? 'Aestheticalillc@gmail.com',
    address: { '@type': 'PostalAddress', streetAddress: usaAddress, addressLocality: 'Philadelphia', addressRegion: 'PA', addressCountry: 'US' },
    areaServed: ['Philadelphia, Pennsylvania, USA', 'Cairo, Egypt'],
  }
  const serviceArabic: Record<string, { title: string; description: string; button: string }> = {
    'Henna Art': { title: 'فن الحناء', description: 'نقوش حناء جميلة تضيف لمسة مميزة إلى مناسبتك.', button: 'اكتشفي فن الحناء' },
    Rejuvenate: { title: 'استعادة النشاط', description: 'اختاري لحظة عناية تساعدكِ على الشعور بالتجدد والراحة.', button: 'احجزي موعداً' },
  }
  const offerArabic: Record<string, { title: string; description: string }> = {
    'Skin Care': { title: 'العناية بالبشرة', description: 'اشتركي، أو قدّمي هدية، أو تسوّقي منتجات العناية بالبشرة.' },
    Subscription: { title: 'الاشتراك', description: 'طقس صغير من العناية يصلكِ بانتظام.' },
    'Gift Cards': { title: 'بطاقات الهدايا', description: 'أهدي من تحبين لحظة من الهدوء والاسترخاء.' },
    'Gift Card': { title: 'بطاقة هدية', description: 'أهدي من تحبين لحظة من الهدوء والاسترخاء.' },
  }
  const bookingHref = (service?: string, location?: string) => {
    const query = new URLSearchParams()
    if (isArabic) query.set('lang', 'ar')
    if (service) query.set('service', service)
    if (location) query.set('location', location)
    const queryString = query.toString()
    return `${queryString ? `/?${queryString}` : '/'}#booking`
  }
  const selectedService = serviceList.find((service) => service.title === params.service)?.title ?? ''
  const selectedLocation = bookingLocations.find((location) => location.value === params.location)?.value ?? bookingLocations[0].value

  return (
    <main lang={isArabic ? 'ar' : 'en'} dir={isArabic ? 'rtl' : 'ltr'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, '\\u003c') }} />
      <div className="announcement"><span>{isArabic ? 'امنحي نفسك لحظة من الراحة.' : setting('announcement', 'A little more you-time looks good on you.')}</span><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{isArabic ? 'اتصلي بنا' : 'Call us'} · {phone}</a></div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label={`${siteName} home`}><span className="brand-mark">A</span><span>{siteName.toUpperCase()}<small>SPA · CAIRO · PHILADELPHIA</small></span></a>
        <nav aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}><a href="#philosophy">{isArabic ? 'قصتنا' : 'Our story'}</a><a href="#services">{isArabic ? 'الخدمات' : 'Services'}</a><a href="#pricing">{isArabic ? 'الأسعار' : 'Pricing'}</a><a href="#gallery">{isArabic ? 'أجواؤنا' : 'The spa'}</a><a href="#locations">{isArabic ? 'مواقعنا' : 'Our locations'}</a><a href="#treats">{isArabic ? 'الهدايا والعناية' : 'Gift & glow'}</a><a href="#booking">{isArabic ? 'احجزي' : 'Request a visit'}</a></nav>
        <div className="header-actions"><a className="language-switch" href={isArabic ? '?lang=en' : '?lang=ar'} lang={isArabic ? 'en' : 'ar'} aria-label={isArabic ? 'Switch to English' : 'التبديل إلى العربية'}>{isArabic ? 'English' : 'العربية'}</a><a className="button button-dark header-book" href={bookingHref()}>{isArabic ? <><span className="header-book-label">احجزي موعدك</span><span className="header-book-short">احجزي</span></> : <><span className="header-book-label">Book a visit</span><span className="header-book-short">Book</span></>} <span aria-hidden="true">→</span></a></div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy"><p className="eyebrow">{isArabic ? 'ملاذكِ بين القاهرة وفيلادلفيا' : setting('hero_kicker', 'A LITTLE ESCAPE IN CAIRO & PHILADELPHIA')}</p><h1><span className="script">{isArabic ? 'أهلاً يا جميلات' : 'Hey, Besties.'}</span><br />{isArabic ? 'دلّلي نفسك واستمتعي بوقتك' : setting('hero_title', 'Pamper & Indulge Yourself Here')}</h1><p className="hero-intro">{isArabic ? 'لحظتك لتتنفسي، وتستعيدي نشاطك، وتعودي أكثر قرباً من نفسك.' : setting('hero_intro', 'Your moment to exhale, reconnect, and leave feeling a little more like you.')}</p><a className="button button-dark" href={bookingHref()}>{isArabic ? 'اكتشفي لحظتك' : setting('hero_cta', 'Find your feel-good')} <span aria-hidden="true">↗</span></a><div className="hero-note"><span>{isArabic ? <>كوني على طبيعتك.<br />وغادري بخفة.</> : <>Come as you are.<br />Leave a little lighter.</>}</span></div></div>
        <div className="hero-visual"><Image src="/aestheticali-hero.png" alt={isArabic ? 'غرفة علاج هادئة ومشمسة في Aestheticali Spa' : 'A calming, sunlit treatment room at Aestheticali Spa'} fill priority sizes="(max-width: 800px) 100vw, 55vw" className="hero-image"/><div className="image-caption"><span>{isArabic ? 'خصصي مساحة لنفسك' : 'MAKE ROOM FOR YOU'}</span><span>01 — 04</span></div><div className="hero-stamp">{isArabic ? <>لحظة<br/><i>لكِ</i><br/>تستحقينها</> : <>A little<br/><i>me time</i><br/>goes a<br/>long way</>}</div></div>
      </section>
      <div className="marquee" aria-label={isArabic ? 'دللي نفسك، استمتعي، تجددي، يا جميلات' : 'Pamper, indulge, rejuvenate, besties'}><div>{isArabic ? 'دلّلي نفسك' : 'PAMPER'} <b>•</b> {isArabic ? 'استمتعي' : 'INDULGE'} <b>•</b> {isArabic ? 'تجددي' : 'REJUVENATE'} <b>•</b> {isArabic ? 'يا جميلات' : 'BESTIES'} <b>•</b> {isArabic ? 'دلّلي نفسك' : 'PAMPER'} <b>•</b> {isArabic ? 'استمتعي' : 'INDULGE'} <b>•</b> {isArabic ? 'تجددي' : 'REJUVENATE'} <b>•</b> {isArabic ? 'يا جميلات' : 'BESTIES'} <b>•</b></div></div>

      <section className="philosophy section-wrap" id="philosophy"><div className="section-label"><span>{isArabic ? 'جوهر تجربتنا' : setting('philosophy_kicker', 'THE HEART OF IT')}</span><span>{isArabic ? '01 / فلسفتنا' : '01 / OUR PHILOSOPHY'}</span></div><div className="philosophy-grid"><h2 className="editable-copy-heading">{isArabic ? <>عناية تشبه<br/><em>نَفَساً عميقاً.</em></> : setting('philosophy_heading', 'Care that feels like a deep breath.')}</h2><div><p>{isArabic ? 'يهدف Aestheticali Spa إلى تقديم خدمات عالية الجودة والفخامة لصديقاتنا. كمنتجع متكامل، نسعى إلى تجديد النشاط في مساحة متوازنة ومتناغمة ومريحة تساعدكِ على الاسترخاء.' : setting('philosophy_copy_1', 'Aestheticali Spa is dedicated to giving our Besties quality and luxury services. As a full-service spa, rejuvenation is the goal: a balanced, harmonious, and relaxing space where you can truly let go.')}</p><p>{isArabic ? 'من علاجات السبا وإزالة الشعر إلى التدليك والحناء، نسعى دائماً لتعودي إلينا راضية ومتجددة وأقرب إلى نفسك.' : setting('philosophy_copy_2', 'From spa treatments and waxing to massages and henna, we always strive to leave you feeling pleased, restored, and very much yourself.')}</p><a className="text-link" href="#services">{isArabic ? 'اكتشفي خدماتنا' : 'Get to know our services'} <span aria-hidden="true">→</span></a></div></div></section>

      <section className="setting-section section-wrap" aria-labelledby="setting-title"><div className="setting-photo"><Image src="/images/aestheticali-greenhouse.jpg" alt={isArabic ? 'مدخل أخضر مضاء بأشعة الشمس ونباتات استوائية' : 'A bright, leafy conservatory entrance with tropical plants'} fill sizes="(max-width: 800px) 100vw, 48vw" className="setting-image"/><span>{isArabic ? 'لحظة من الهدوء' : 'A MOMENT OF CALM'}</span></div><div className="setting-copy"><p className="eyebrow">{isArabic ? 'مكانكِ لتستعيدي توازنك' : setting('setting_kicker', 'A LITTLE SPACE TO RESET')}</p><h2 id="setting-title" className="editable-copy-heading">{isArabic ? <>اتركي العالم بالخارج.<br/><em>هذه اللحظة لكِ.</em></> : setting('setting_heading', 'Leave the world outside. This moment is yours.')}</h2><p>{isArabic ? 'استمتعي بلحظة هادئة، محاطة بالخضرة والضوء، وخذي وقتاً لنفسك قبل أن تكملي يومك.' : setting('setting_copy', 'Take a slower breath, find a little quiet, and give yourself room to enjoy the moment before the rest of your day.')}</p><a className="text-link" href="#services">{isArabic ? 'اختاري خدمتك' : 'Explore our services'} <span aria-hidden="true">→</span></a></div></section>

      <section className="services-section" id="services"><div className="section-wrap"><div className="section-label"><span>{isArabic ? 'طقسكِ القادم' : 'YOUR NEXT LITTLE RITUAL'}</span><span>{isArabic ? '02 / أجمل ما لدينا' : '02 / THE GOOD STUFF'}</span></div><div className="section-heading"><div><p className="eyebrow">{isArabic ? 'لمسة تناسب كل جانب منكِ' : setting('services_kicker', 'A LITTLE SOMETHING FOR EVERY YOU')}</p><h2 className="editable-copy-heading">{isArabic ? <>اختاري ما <em>يسعدكِ.</em></> : setting('services_heading', 'Find your feel-good.')}</h2></div><p>{isArabic ? 'لدينا مجموعة من الخدمات لدعم راحتكِ. اختاري ما ترغبين بحجزه ودعينا نهتم بالباقي.' : setting('services_intro', "We have a variety of services to support your wellness. Choose what you're looking to book and let us take it from there.")}</p></div><div className="service-grid">{serviceList.map((service, index) => <article className={`service-card service-card-${index % 2}`} key={service.id}><div className="service-card-top"><span>0{index + 1}</span><span>•</span></div><div className="service-card-copy"><p className="eyebrow">{isArabic ? 'من اختيارات Aestheticali' : 'AESTHETICALI FAVORITE'}</p><h3>{isArabic ? serviceArabic[service.title]?.title ?? service.title : service.title}</h3><p>{isArabic ? serviceArabic[service.title]?.description ?? service.description : service.description}</p><a className="text-link" href={bookingHref(service.title)}>{isArabic ? 'اختاري هذه الخدمة' : 'Book this service'} <span aria-hidden="true">→</span></a></div></article>)}</div><p className="service-footnote">{isArabic ? 'يرجى اختيار الخدمة التي ترغبين بحجزها' : "PLEASE SELECT THE SERVICE YOU'RE LOOKING TO BOOK"}</p></div></section>

      <PricingSection isArabic={isArabic} prices={priceList} />

      <section className="treats section-wrap" id="treats"><div className="section-label"><span>{isArabic ? 'شاركي الشعور الجميل' : 'PASS THE GOOD FEELING ON'}</span><span>{isArabic ? '03 / هدايا صغيرة' : '03 / LITTLE TREATS'}</span></div><div className="section-heading"><div><p className="eyebrow">{isArabic ? 'لكِ أو لشخصكِ المفضل' : 'FOR YOU OR YOUR FAVORITE HUMAN'}</p><h2>{isArabic ? <>أهدي لمسة من <em>الإشراق.</em></> : <>Give a little <em>glow.</em></>}</h2></div><p>{isArabic ? 'لا تفوّتي فرصة تدليل نفسك أو من تحبين.' : setting('treats_intro', 'Never miss the opportunity to pamper yourself or others.')}</p></div><div className="offer-grid">{offerList.map((offer, index) => <article className="offer-card" key={offer.id}><span className="offer-number">0{index + 1}</span>{offer.badge && <span className="offer-badge">{isArabic && offer.badge.toLowerCase().includes('coming') ? 'قريباً' : offer.badge}</span>}<h3>{isArabic ? offerArabic[offer.title]?.title ?? offer.title : offer.title}</h3><p>{isArabic ? offerArabic[offer.title]?.description ?? offer.description : offer.description}</p>{offer.href ? <a href={offer.href} target="_blank" rel="noreferrer" className="text-link">{isArabic ? 'أهديها لمن تحبين' : 'Treat somebody'} <span aria-hidden="true">↗</span></a> : <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="text-link">{isArabic ? 'اتصلي للطلب' : 'Call to place an order'} <span aria-hidden="true">→</span></a>}</article>)}</div></section>

      <section className="gallery-section section-wrap" id="gallery"><div className="section-label"><span>{isArabic ? 'لحظات من مساحتنا' : 'A CLOSER LOOK AROUND'}</span><span>{isArabic ? '04 / أجواء السبا' : '04 / INSIDE THE SPA'}</span></div><div className="section-heading"><div><p className="eyebrow">{isArabic ? 'مكان هادئ لكِ' : 'A REAL MOMENT, JUST FOR YOU'}</p><h2>{isArabic ? <>تفاصيل صغيرة،<br/><em>راحة كبيرة.</em></> : <>Little details.<br/><em>A softer day.</em></>}</h2></div><p>{isArabic ? 'شاهدي لمحة عن العناية والهدوء في انتظارك.' : setting('gallery_intro', 'Step inside for a glimpse of the gentle care and quiet moments waiting for you.')}</p></div><div className="gallery-grid">{galleryList.map((photo, index) => <figure className={`gallery-photo gallery-photo-${index}`} key={photo.id}><div className="gallery-image-wrap"><Image src={photo.image} alt={photo.alt} fill unoptimized sizes="(max-width: 700px) 100vw, 33vw" className="gallery-image" /></div><figcaption><span>{photo.title}</span><span>0{index + 1}</span></figcaption></figure>)}</div></section>

      <section className="spa-film section-wrap" aria-labelledby="spa-film-title">
        <div className="spa-film-copy">
          <p className="eyebrow">{isArabic ? 'لحظة هدوء قصيرة' : setting('film_kicker', 'A QUIET MOMENT, IN MOTION')}</p>
          <h2 id="spa-film-title" className="editable-copy-heading">{isArabic ? <>خذي نفساً<br/><em>واسترخي.</em></> : setting('film_heading', 'Take a breath. Stay awhile.')}</h2>
          <p>{isArabic ? 'مشهد هادئ من صور السبا، في فيديو قصير وصامت.' : setting('film_intro', 'A short, silent moving collage made from moments around the spa.')}</p>
          <span className="spa-film-duration">{isArabic ? 'فيديو صامت · ٧ ثوانٍ' : 'SILENT MONTAGE · 7 SECONDS'}</span>
        </div>
        <video className="spa-film-video" controls playsInline preload="metadata" poster="/images/spa-massage.png" aria-label={isArabic ? 'فيديو هادئ من صور السبا' : 'A quiet spa photo montage'}>
          <source src="/aestheticali-spa-moments.mp4" type="video/mp4" />
          {isArabic ? 'متصفحك لا يدعم تشغيل الفيديو.' : 'Your browser does not support video playback.'}
        </video>
      </section>

      <section className="instagram-feature section-wrap" aria-labelledby="instagram-title">
        <a className="instagram-visual" href="https://www.instagram.com/reneeniuvellespa/" target="_blank" rel="noreferrer" aria-label={isArabic ? 'شاهدي المزيد على إنستغرام' : 'Visit Renee Niuvell Spa on Instagram'}>
          <Image src="/images/spa-room.png" alt={isArabic ? 'غرفة علاج هادئة في السبا' : 'A quiet treatment room at the spa'} fill sizes="(max-width: 700px) 100vw, 48vw" className="instagram-image" />
          <span className="instagram-handle">@RENEENIUVELLSPA</span>
          <span className="instagram-play" aria-hidden="true">↗</span>
        </a>
        <div className="instagram-copy">
          <p className="eyebrow">{isArabic ? 'لحظات من الاستوديو' : setting('instagram_kicker', 'A LITTLE MORE FROM THE STUDIO')}</p>
          <h2 id="instagram-title" className="editable-copy-heading">{isArabic ? <>شاهدي لحظات<br/><em>العناية اليومية.</em></> : setting('instagram_heading', 'Come see the little rituals.')}</h2>
          <p>{isArabic ? 'تابعي ريني على إنستغرام لمشاهدة المزيد من لحظات السبا ومقاطع الفيديو.' : setting('instagram_copy', 'Follow Renee for more spa moments and videos from the studio.')}</p>
          <a className="text-link" href="https://www.instagram.com/reneeniuvellespa/" target="_blank" rel="noreferrer">{isArabic ? 'شاهدي إنستغرام' : 'See studio videos on Instagram'} <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="locations-section section-wrap" id="locations" aria-labelledby="locations-title"><div className="section-label"><span>{isArabic ? 'مساحتكِ في مدينتكِ' : 'A SOFTER PLACE, CLOSER TO YOU'}</span><span>{isArabic ? '05 / مواقعنا' : '05 / OUR LOCATIONS'}</span></div><div className="section-heading"><div><p className="eyebrow">{isArabic ? 'القاهرة أو فيلادلفيا' : 'CAIRO OR PHILADELPHIA'}</p><h2 id="locations-title">{isArabic ? <>مدينتان،<br/><em>لحظتكِ لكِ.</em></> : <>Two cities.<br/><em>Your moment.</em></>}</h2></div><p>{isArabic ? 'اختاري المدينة التي تناسبكِ، ثم أرسلي طلب زيارتكِ مباشرة من موقعنا.' : setting('locations_intro', 'Choose the city that works for you, then send your appointment request right here on our website.')}</p></div><div className="location-grid">{bookingLocations.map((location) => <article className="location-card" key={location.value}><div className="location-image-wrap"><Image src={location.image} alt={location.alt} fill sizes="(max-width: 700px) 100vw, 40vw" className="location-image"/><span className="location-photo-label">{location.value === 'Cairo, Egypt' ? (isArabic ? 'القاهرة · مصر' : 'CAIRO · EGYPT') : (isArabic ? 'فيلادلفيا · الولايات المتحدة' : 'PHILADELPHIA · USA')}</span></div><div className="location-card-copy"><p className="eyebrow">{location.value === 'Cairo, Egypt' ? (isArabic ? 'مصر' : 'EGYPT') : (isArabic ? 'الولايات المتحدة' : 'UNITED STATES')}</p><h3>{isArabic ? location.cityArabic : location.city}</h3><p className="location-region">{isArabic ? location.regionArabic : location.region}</p><p className="location-address">{location.value === 'Philadelphia, USA' ? usaAddress : (isArabic ? 'القاهرة، مصر · بالمواعيد' : 'Cairo, Egypt · By appointment')}</p>{location.value === 'Cairo, Egypt' && <a className="location-phone" href={`tel:${phone.replace(/[^+\\d]/g, '')}`}>{isArabic ? `للاستفسار عن مواعيد القاهرة · ${phone}` : `Cairo appointment inquiries · ${phone}`}</a>}<a className="button button-dark" href={bookingHref(undefined, location.value)}>{location.value === 'Cairo, Egypt' ? (isArabic ? 'احجزي في القاهرة' : 'Request Cairo visit') : (isArabic ? 'احجزي في فيلادلفيا' : 'Request Philadelphia visit')} <span aria-hidden="true">→</span></a></div></article>)}</div></section>

      <section className="booking-steps section-wrap" aria-labelledby="booking-steps-title"><div className="section-label"><span>{isArabic ? 'زيارتكِ بكل سهولة' : 'YOUR VISIT, MADE SIMPLE'}</span><span>{isArabic ? 'كيف يعمل الحجز' : 'HOW BOOKING WORKS'}</span></div><h2 id="booking-steps-title">{isArabic ? <>خطوات بسيطة،<br/><em>وقت لكِ.</em></> : <>A few details.<br/><em>Then it’s you-time.</em></>}</h2><ol className="booking-steps-grid"><li><span>01</span><div><h3>{isArabic ? 'اختاري المدينة' : 'Choose your city'}</h3><p>{isArabic ? 'حددي القاهرة أو فيلادلفيا في طلبك.' : 'Select Cairo or Philadelphia in your request.'}</p></div></li><li><span>02</span><div><h3>{isArabic ? 'أخبرينا بما تحتاجين' : 'Tell us what you need'}</h3><p>{isArabic ? 'اختاري الخدمة والموعد المناسب لكِ.' : 'Choose a service and a date that suits you.'}</p></div></li><li><span>03</span><div><h3>{isArabic ? 'نؤكد موعدكِ' : 'We confirm your visit'}</h3><p>{isArabic ? 'سنراجع طلبكِ ونتواصل معكِ لتأكيد التفاصيل.' : 'We’ll review your request and contact you to confirm the details.'}</p></div></li></ol></section>

      <section className="booking-section section-wrap" id="booking"><div className="booking-intro"><p className="eyebrow">{isArabic ? 'ابدئي بلحظة لنفسك' : setting('booking_kicker', 'LET’S FIND YOUR MOMENT')}</p><h2 className="editable-copy-heading">{isArabic ? <>لنخطط لزيارتكِ<br/><em>يا جميلة.</em></> : setting('booking_heading', 'Let’s make room for you.')}</h2><p>{isArabic ? 'اختاري موقعكِ وخدمتكِ وأرسلي الطلب من هنا؛ سنتواصل معكِ لتأكيد الوقت المناسب.' : setting('booking_intro', 'Choose your location and service, send a request right here, and we’ll contact you to confirm a time that works.')}</p><a className="text-link" href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{isArabic ? `اتصلي بنا · ${phone}` : `Prefer to call? ${phone}`} <span aria-hidden="true">→</span></a></div><div className="booking-form-wrap">{params.booking === 'sent' && <p className="booking-feedback" role="status">{isArabic ? 'تم استلام طلبكِ. سنتواصل معكِ قريباً.' : 'Your request is in. We’ll be in touch soon.'}</p>}{params.booking === 'invalid' && <p className="booking-feedback booking-feedback-error" role="alert">{isArabic ? 'يرجى التحقق من التفاصيل والمحاولة مرة أخرى.' : 'Please check your details and try again.'}</p>}<form action={submitBookingRequest} className="booking-form"><div className="booking-fields"><label>{isArabic ? 'الاسم' : 'Your name'}<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label><label>{isArabic ? 'البريد الإلكتروني' : 'Email address'}<input name="email" type="email" autoComplete="email" required maxLength={254}/></label><label>{isArabic ? 'رقم الهاتف' : 'Phone number'}<input name="phone" type="tel" autoComplete="tel" required minLength={5} maxLength={30}/></label><label>{isArabic ? 'الموقع' : 'Location'}<select name="location" required defaultValue={selectedLocation}>{bookingLocations.map((location) => <option key={location.value} value={location.value}>{isArabic ? `${location.cityArabic} · ${location.regionArabic}` : `${location.city} · ${location.region}`}</option>)}</select></label><label>{isArabic ? 'الخدمة' : 'Service'}<select name="service" required defaultValue={selectedService}><option value="" disabled>{isArabic ? 'اختاري خدمة' : 'Choose a service'}</option>{serviceList.map((service) => <option key={service.id} value={service.title}>{service.title}</option>)}</select></label><label>{isArabic ? 'التاريخ المفضل (اختياري)' : 'Preferred date (optional)'}<input name="requestedDate" type="date" /></label><label className="booking-message">{isArabic ? 'ملاحظة (اختياري)' : 'Anything you’d like us to know (optional)'}<textarea name="message" rows={3} maxLength={1000}/></label><label className="booking-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div><button className="button button-dark" type="submit">{isArabic ? 'إرسال طلب الموعد' : 'Send booking request'} <span aria-hidden="true">→</span></button><p className="booking-privacy">{isArabic ? 'هذه الخطوة ترسل طلباً فقط؛ سنؤكد الموعد معكِ مباشرة.' : 'This sends a request only. We’ll confirm your appointment with you directly.'}</p></form></div></section>

      <section className="closing"><p className="eyebrow">{isArabic ? 'مساحتكِ الهادئة' : 'YOUR SOFT PLACE TO LAND'}</p><h2>{isArabic ? <>نتطلع لرؤيتكِ<br/><em>قريباً يا جميلة.</em></> : <>We hope to see<br/><em>you soon, Bestie.</em></>}</h2><a className="button button-light" href={bookingHref()}>{isArabic ? 'احجزي وقتاً لنفسك' : 'Request your visit'} <span aria-hidden="true">→</span></a></section>
      <footer id="contact" className="footer"><div className="footer-main"><div><a className="brand footer-brand" href="#home"><span className="brand-mark">A</span><span>{siteName.toUpperCase()}<small>SPA · CAIRO · PHILADELPHIA</small></span></a><p className="footer-tagline">{isArabic ? 'القليل من العناية يصنع فرقاً كبيراً.' : 'A little care goes a long way.'}</p></div><div className="footer-detail"><p className="eyebrow">{isArabic ? 'تواصلي معنا' : 'COME SAY HI'}</p><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a><a href={`mailto:${contact?.email ?? 'Aestheticalillc@gmail.com'}`}>{contact?.email ?? 'Aestheticalillc@gmail.com'}</a></div><div className="footer-detail"><p className="eyebrow">{isArabic ? 'اعثري علينا' : 'FIND YOUR WAY'}</p><a href={`https://maps.google.com/?q=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer">{address} <span aria-hidden="true">↗</span></a><p>{contact?.noticeText ?? 'Please give 48hr turn around'}</p></div><div className="footer-detail"><p className="eyebrow">{isArabic ? 'حددي موعدكِ' : 'MAKE IT A DATE'}</p><a href={bookingHref()}>{isArabic ? 'احجزي موعداً →' : 'Request an appointment →'}</a><a href="https://www.instagram.com/reneeniuvellespa/" target="_blank" rel="noreferrer">Instagram ↗</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Aestheticali Spa. {isArabic ? 'صُنع بعناية.' : 'Made with care.'}</span><a href="/admin">{isArabic ? 'دخول المالكة' : 'Owner login'}</a><span>{isArabic ? 'القاهرة · فيلادلفيا' : 'Cairo, Egypt · Philadelphia, PA'}</span></div></footer>
    </main>
  )
}
