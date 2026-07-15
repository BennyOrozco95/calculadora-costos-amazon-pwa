import type { ProductInput } from '../lib/calculations'

type Props = {
  product: ProductInput
  index: number
  onChange: (product: ProductInput) => void
  onRemove: () => void
  canRemove: boolean
}

const promotionFields = [
  ['fixedCouponPerUnit', 'Cupón fijo por unidad', '$'],
  ['fixedCouponTotal', 'Cupón fijo total', '$'],
  ['percentCoupon', 'Cupón porcentual', '%'],
  ['subscribeSavePercent', 'Planea y Ahorra', '%'],
  ['fiveOrMorePercent', '5 unidades o más', '%'],
  ['tenOrMorePercent', '10 unidades o más', '%'],
  ['anyFivePercent', '10% en cualquier 5', '%'],
] as const

export function ProductCard({ product, index, onChange, onRemove, canRemove }: Props) {
  const update = (field: keyof ProductInput, value: string | boolean) => {
    onChange({ ...product, [field]: typeof value === 'boolean' ? value : field === 'name' ? value : Number(value) })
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
      <h3>Promociones</h3>
      <p className="hint">Deja en cero las promociones que no apliquen. Cada porcentaje se calcula desde el subtotal base.</p>
      <div className="fields promos">
        {promotionFields.map(([field, label, unit]) => (
          <label key={field}>{label} ({unit})
            <input type="number" min="0" step="0.01" inputMode="decimal" value={product[field] || ''} onChange={(event) => update(field, event.target.value)} />
          </label>
        ))}
        <label className="checkbox"><input type="checkbox" checked={product.threeForTwo} onChange={(event) => update('threeForTwo', event.target.checked)} /> Promoción 3x2</label>
      </div>
    </article>
  )
}
