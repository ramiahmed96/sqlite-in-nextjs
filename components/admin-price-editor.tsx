import type { menuPrices } from '@/lib/schema'
import { updateMenuPrice } from '@/app/admin/actions'

type MenuPrice = typeof menuPrices.$inferSelect

const groups = [
  { key: 'massage', label: 'Massage' },
  { key: 'waxing', label: 'Waxing' },
] as const

export function PriceEditor({ prices, saved }: { prices: MenuPrice[]; saved: boolean }) {
  return (
    <section className="admin-panel price-management-panel" id="price-management" aria-labelledby="price-management-title">
      <div className="panel-title">
        <div>
          <p className="eyebrow">LIVE MENU</p>
          <h2 id="price-management-title">Service prices</h2>
        </div>
        <span className="status-pill">EGP</span>
      </div>
      <p>Update a base price here. The public menu applies its outside-area adjustment automatically.</p>
      {saved && <p className="price-saved-message" role="status">Price saved. The live menu has been updated.</p>}
      <div className="price-editor-groups">
        {groups.map((group) => (
          <section className="price-editor-group" key={group.key} aria-labelledby={`price-group-${group.key}`}>
            <h3 id={`price-group-${group.key}`}>{group.label}</h3>
            <div className="price-editor-list">
              {prices.filter((price) => price.groupKey === group.key).map((price) => {
                const inputId = `menu-price-${price.id}`
                return (
                  <div className="price-editor-row" key={price.id}>
                    <div className="price-editor-name">
                      <strong>{price.name}</strong>
                      <span lang="ar" dir="rtl">{price.nameArabic}{price.durationArabic ? ` · ${price.durationArabic}` : ''}</span>
                    </div>
                    <form action={updateMenuPrice} className="price-editor-form">
                      <input type="hidden" name="id" value={price.id} />
                      <label htmlFor={inputId}>Price in EGP
                        <input id={inputId} name="price" type="number" min="0" max="1000000" step="1" inputMode="numeric" defaultValue={price.price} required />
                      </label>
                      <button className="button button-small button-dark" type="submit">Save</button>
                    </form>
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
