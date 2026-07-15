import { useEffect, useMemo, useState } from 'react'
import { ProductCard } from './components/ProductCard'
import { calculateOrder, discountLabels, type ProductInput } from './lib/calculations'
import './styles.css'

const STORAGE_KEY = 'amazon-costs-products'
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

const emptyProduct = (): ProductInput => ({
  id: crypto.randomUUID?.() ?? `product-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  name: '',
  unitPrice: 0,
  quantity: 1,
  subscribeSavePercent: 0,
  fiveOrMorePercent: 0,
  tenOrMorePercent: 0,
  anyFivePercent: 0,
  fixedCouponPerUnit: 0,
  fixedCouponTotal: 0,
  percentCoupon: 0,
  threeForTwo: false,
})

const initialProducts = (): ProductInput[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : null
    return Array.isArray(parsed) && parsed.length > 0 ? parsed as ProductInput[] : [emptyProduct()]
  } catch {
    return [emptyProduct()]
  }
}

const money = (value: number) => currency.format(value)

export default function App() {
  const [products, setProducts] = useState<ProductInput[]>(initialProducts)
  const order = useMemo(() => calculateOrder(products), [products])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  }, [products])

  const updateProduct = (product: ProductInput) => {
    setProducts((current) => current.map((item) => item.id === product.id ? product : item))
  }

  const removeProduct = (id: string) => {
    setProducts((current) => current.length === 1 ? current : current.filter((item) => item.id !== id))
  }

  const clearOrder = () => setProducts([emptyProduct()])

  return (
    <main>
      <header className="hero">
        <span className="eyebrow">Herramienta personal</span>
        <h1>Calculadora de costos Amazon</h1>
        <p>Calcula el costo neto real de una orden con promociones acumulables.</p>
      </header>

      <section className="notice" aria-label="Regla de cálculo">
        <strong>Regla de cálculo:</strong> los descuentos son independientes y se calculan sobre el subtotal original de cada producto. Tus datos se guardan únicamente en este dispositivo.
      </section>

      <section className="editor" aria-label="Productos de la orden">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            onChange={updateProduct}
            onRemove={() => removeProduct(product.id)}
            canRemove={products.length > 1}
          />
        ))}
        <div className="actions">
          <button className="add" type="button" onClick={() => setProducts((items) => [...items, emptyProduct()])}>+ Agregar producto</button>
          <button className="clear" type="button" onClick={clearOrder}>Limpiar orden</button>
        </div>
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading"><div><span className="eyebrow">Resultado</span><h2>Resumen de la orden</h2></div></div>
        {order.items.map((item) => {
          const activeDiscounts = Object.entries(item.discounts).filter(([, value]) => value > 0)
          return (
            <article className="result-item" key={item.id}>
              <div className="result-name">
                <strong>{item.name.trim() || 'Producto sin nombre'}</strong>
                <span>{item.quantity} × {money(item.unitPrice)}</span>
              </div>
              <dl className="breakdown">
                <div><dt>Subtotal base</dt><dd>{money(item.subtotal)}</dd></div>
                {activeDiscounts.map(([key, value]) => <div className="discount-line" key={key}><dt>{discountLabels[key as keyof typeof discountLabels]}</dt><dd>−{money(value)}</dd></div>)}
                <div className="total-line"><dt>Descuento total</dt><dd>−{money(item.totalDiscount)}</dd></div>
              </dl>
              <div className="net-result">
                <span>Costo neto</span><strong>{money(item.netTotal)}</strong><small>Promedio unitario: {money(item.netUnit)}</small>
              </div>
            </article>
          )
        })}
        <div className="grand-total">
          <span><small>Subtotal original</small>{money(order.subtotal)}</span>
          <span className="discount"><small>Descuento total</small>−{money(order.discount)}</span>
          <strong><small>Costo neto total</small>{money(order.netTotal)}</strong>
        </div>
      </section>
    </main>
  )
}
