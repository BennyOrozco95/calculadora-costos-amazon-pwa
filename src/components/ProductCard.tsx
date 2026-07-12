import type { ProductInput } from '../lib/calculations'

type Props = { product: ProductInput; index: number; onChange: (product: ProductInput) => void; onRemove: () => void }
const moneyFields = [
  ['fixedCouponPerUnit', 'Cupón fijo por unidad'], ['fixedCouponTotal', 'Cupón fijo total'], ['percentCoupon', 'Cupón porcentual (%)'],
  ['subscribeSavePercent', 'Planea y Ahorra (%)'], ['fiveOrMorePercent', '5 unidades o más (%)'], ['tenOrMorePercent', '10 unidades o más (%)'], ['anyFivePercent', '10% en cualquier 5 (%)'],
] as const

export function ProductCard({ product, index, onChange, onRemove }: Props) {
  const update = (field: keyof ProductInput, value: string | boolean) => onChange({ ...product, [field]: typeof value === 'boolean' ? value : field === 'name' ? value : Number(value) })
  return <article className="product-card">
    <div className="card-heading"><h2>Producto {index + 1}</h2><button className="remove" onClick={onRemove} aria-label="Eliminar producto">Eliminar</button></div>
    <div className="fields main-fields">
      <label>Nombre<input value={product.name} onChange={(e) => update('name', e.target.value)} placeholder="Ej. New Mix Vampiro 2 L" /></label>
      <label>Precio base unitario<input type="number" min="0" step="0.01" value={product.unitPrice || ''} onChange={(e) => update('unitPrice', e.target.value)} /></label>
      <label>Cantidad<input type="number" min="0" step="1" value={product.quantity || ''} onChange={(e) => update('quantity', e.target.value)} /></label>
    </div>
    <h3>Promociones</h3>
    <div className="fields promos">
      {moneyFields.map(([field, label]) => <label key={field}>{label}<input type="number" min="0" step="0.01" value={product[field] || ''} onChange={(e) => update(field, e.target.value)} /></label>)}
      <label className="checkbox"><input type="checkbox" checked={product.threeForTwo} onChange={(e) => update('threeForTwo', e.target.checked)} /> Promoción 3x2</label>
    </div>
  </article>
}
