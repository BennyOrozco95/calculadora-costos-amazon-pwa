import {
  fixedPromotionPercentages,
  type FixedPromotionField,
  type ProductInput,
} from '../lib/calculations'

type Props = {
  product: ProductInput
  index: number
  onChange: (product: ProductInput) => void
  onRemove: () => void
  canRemove: boolean
}

const couponFields = [
  ['fixedCouponPerUnit', 'Cupón fijo por unidad', '$'],
  ['fixedCouponTotal', 'Cupón fijo total', '$'],
  ['percentCoupon', 'Cupón porcentual', '%'],
] as const

const fixedPromotions: Array<[FixedPromotionField, string]> = [
  ['subscribeSavePercent', 'Planea y Ahorra 5%'],
  ['subscribeSaveTenPercent', 'Planea y Ahorra 10%'],
  ['fiveOrMorePercent', '5 unidades o más'],
  ['tenOrMorePercent', '10 unidades o más'],
  ['anyFivePercent', '10% en cualquier 5'],
]

export function ProductCard({ product, index, onChange, onRemove, canRemove }: Props) {
  const update = (field: keyof ProductInput, value: string | boolean) => {
    onChange({ ...product, [field]: typeof value === 'boolean' ? value : field === 'name' ? value : Number(value) })
  }

  const toggleFixedPromotion = (field: FixedPromotionField, enabled: boolean) => {
    onChange({ ...product, [field]: enabled ? fixedPromotionPercentages[field] : 0 })
  }

  return (
    <article className="product-card">
      <div className="card-heading">
        <h2>Producto {index + 1}</h2>
        {canRemove && <button className="remove" type="button" onClick={onRemove}>Eliminar</button>}
      </div>
      <div className="fields main-fields">
        <label>Nombre del producto
          <input value={product.name} onChange={(event) => update('name', event.target.value)} placeholder="Ej. New Mix Vampiro 2 L" />
        </label>
        <label>Precio base unitario (MXN)
          <input type="number" min="0" step="0.01" inputMode="decimal" value={product.unitPrice || ''} onChange={(event) => update('unitPrice', event.target.value)} />
        </label>
        <label>Cantidad
          <input type="number" min="0" step="1" inputMode="numeric" value={product.quantity || ''} onChange={(event) => update('quantity', event.target.value)} />
        </label>
      </div>
      <h3>Cupones variables</h3>
      <p className="hint">Completa únicamente el tipo de cupón que aparezca en el producto.</p>
      <div className="fields coupon-fields">
        {couponFields.map(([field, label, unit]) => (
          <label key={field}>{label} ({unit})
            <input type="number" min="0" step="0.01" inputMode="decimal" value={product[field] || ''} onChange={(event) => update(field, event.target.value)} />
          </label>
        ))}
      </div>
      <h3>Promociones fijas</h3>
      <p className="hint">Marca las promociones aplicables; el porcentaje se agrega automáticamente.</p>
      <div className="promotion-grid">
        {fixedPromotions.map(([field, label]) => (
          <label className="promotion-toggle" key={field}>
            <input
              type="checkbox"
              checked={product[field] > 0}
              onChange={(event) => toggleFixedPromotion(field, event.target.checked)}
            />
            <span><strong>{label}</strong><small>{fixedPromotionPercentages[field]}% del subtotal base</small></span>
          </label>
        ))}
        <label className="promotion-toggle">
          <input type="checkbox" checked={product.threeForTwo} onChange={(event) => update('threeForTwo', event.target.checked)} />
          <span><strong>Promoción 3x2</strong><small>Una unidad gratis por cada grupo de tres</small></span>
        </label>
      </div>
    </article>
  )
}
