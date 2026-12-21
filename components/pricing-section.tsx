'use client'

import { useState } from 'react'

type PriceItem = { name: string; duration?: string; price: number; nameArabic: string; durationArabic?: string }

const massage: PriceItem[] = [
  { name: 'Full Body', duration: '60 min', price: 1200, nameArabic: 'مساج الجسم بالكامل', durationArabic: '٦٠ دقيقة' },
  { name: 'Back', duration: '30 min', price: 700, nameArabic: 'مساج الظهر', durationArabic: '٣٠ دقيقة' },
  { name: 'Headache Relief', duration: '30 min', price: 650, nameArabic: 'تخفيف الصداع', durationArabic: '٣٠ دقيقة' },
  { name: 'Pain Relief', duration: '60 min', price: 1500, nameArabic: 'تخفيف الألم', durationArabic: '٦٠ دقيقة' },
  { name: 'Reflexology', duration: '30 min', price: 650, nameArabic: 'ريفلكسولوجي', durationArabic: '٣٠ دقيقة' },
]

const waxing: PriceItem[] = [
  { name: 'Full Leg', price: 600, nameArabic: 'الساق بالكامل' },
  { name: 'Half Leg', price: 350, nameArabic: 'نصف الساق' },
  { name: 'Arms', price: 400, nameArabic: 'الذراعان' },
  { name: 'Underarms', price: 200, nameArabic: 'الإبطان' },
  { name: 'Mustache', price: 100, nameArabic: 'الشارب' },
  { name: 'Back', price: 400, nameArabic: 'الظهر' },
  { name: 'Signature Silky Smooth', price: 1000, nameArabic: 'سيغنتشر سيلكي سموز' },
]

const promotions = [
  { english: 'Glow & Relax', englishDetail: 'Any wax + any massage — save 10%', arabic: 'توهج واسترخاء', arabicDetail: 'أي خدمة واكس + أي مساج — وفّري ١٠٪' },
  { english: 'Bring a friend', englishDetail: 'Refer a friend — you both get 10% off', arabic: 'أحضري صديقة', arabicDetail: 'أحيلي صديقة — واحصلا معاً على خصم ١٠٪' },
  { english: 'Book together', englishDetail: '2+ bookings, same area, same day — 15% off each', arabic: 'احجزن معاً', arabicDetail: 'حجزان أو أكثر، في المنطقة نفسها واليوم نفسه — خصم ١٥٪ لكل حجز' },
]

function formatPrice(price: number, outsideArea: boolean) {
  const adjustedPrice = outsideArea ? Math.round(price * 1.1) : price
  return `EGP ${adjustedPrice.toLocaleString('en-US')}`
}

export function PricingSection({ isArabic }: { isArabic: boolean }) {
  const [outsideArea, setOutsideArea] = useState(false)
  const serviceGroups = [
    { title: isArabic ? 'المساج' : 'Massage', items: massage },
    { title: isArabic ? 'إزالة الشعر بالشمع' : 'Waxing', items: waxing },
  ]

  return (
    <section className="pricing-section" id="pricing" aria-labelledby="pricing-title" lang={isArabic ? 'ar' : 'en'} dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="pricing-inner">
        <div className="pricing-heading">
          <p className="eyebrow">{isArabic ? 'عناية تصل إليكِ' : 'CARE THAT COMES TO YOU'}</p>
          <h2 id="pricing-title">{isArabic ? <>المساج والواكس،<br /><em>على طريقتكِ.</em></> : <>Massage & waxing,<br /><em>at your place.</em></>}</h2>
          <p className="pricing-lead">{isArabic ? 'أخصائية تجميل مرخصة · خبرة ٤ سنوات · خدمات متنقلة في منزلكِ' : 'Licensed esthetician · 4 years of experience · Mobile treatments at your home'}</p>
        </div>

        <div className="pricing-area-control" role="group" aria-label={isArabic ? 'اختاري منطقة الخدمة' : 'Choose service area'}>
          <button type="button" aria-pressed={!outsideArea} onClick={() => setOutsideArea(false)}>{isArabic ? 'داخل منطقة الخدمة' : 'Within service area'}</button>
          <button type="button" aria-pressed={outsideArea} onClick={() => setOutsideArea(true)}>{isArabic ? 'خارج المنطقة · +١٠٪' : 'Outside service area · +10%'}</button>
        </div>

        <div className="pricing-groups">
          {serviceGroups.map((group) => (
            <section className="price-group" key={group.title} aria-label={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item.name}>
                    <span className="price-item-name">{isArabic ? item.nameArabic : item.name}{item.duration && <small>{isArabic ? item.durationArabic : item.duration}</small>}</span>
                    <span className="price-value">{formatPrice(item.price, outsideArea)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="pricing-note">{isArabic ? 'الأسعار بالجنيه المصري. قد تُضاف رسوم انتقال، وهي غير مشمولة. السعر خارج منطقة الخدمة يزيد ١٠٪.' : 'Prices in EGP. Travel fees are not included. Outside-area prices are 10% higher.'}</p>

        <div className="pricing-promotions">
          {promotions.map((promotion) => (
            <article key={promotion.english}>
              <h3>{isArabic ? promotion.arabic : promotion.english}</h3>
              <p>{isArabic ? promotion.arabicDetail : promotion.englishDetail}</p>
            </article>
          ))}
        </div>

        <div className="pricing-contact">
          <p>{isArabic ? 'للحجز والاستفسار عبر واتساب' : 'Book or ask a question on WhatsApp'}</p>
          <div>
            <a href="https://wa.me/201041450849" target="_blank" rel="noreferrer">+20 104 145 0849</a>
            <a href="https://wa.me/12672583670" target="_blank" rel="noreferrer">+1 267 258 3670</a>
          </div>
          <a className="pricing-instagram" href="https://instagram.com/reneenouvellespa" target="_blank" rel="noreferrer">@reneenouvellespa ↗</a>
        </div>
      </div>
    </section>
  )
}
