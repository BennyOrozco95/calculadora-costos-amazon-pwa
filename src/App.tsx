import { useEffect, useMemo, useState } from 'react'
import { ProductCard } from './components/ProductCard'
import {
  calculateOrder,
  discountLabels,
  fixedPromotionPercentages,
  type ProductInput,
} from './lib/calculations'
import './styles.css'

const STORAGE_KEY = 'amazon-costs-products'
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

const emptyProduct = (): ProductInput => ({
  id: crypto.randomUUID?.() ?? `product-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  name: '',
  unitPrice: 0,
  quantity: 1,
  subscribeSavePercent: 0,
  subscribeSaveTenPercent: 0,
  fiveOrMorePercent: 0,
  tenOrMorePercent: 0,
  anyFivePercent: 0,
  fixedCouponPerUnit: 0,
  fixedCouponTotal: 0,
  percentCoupon: 0,
  threeForTwo: false,
})

const normalizeProduct = (stored: Partial<ProductInput>): ProductInput => ({
  ...emptyProduct(),
  ...stored,
  id: typeof stored.id === 'string' && stored.id ? stored.id : emptyProduct().id,
  subscribeSavePercent: Number(stored.subscribeSavePercent) > 0 ? fixedPromotionPercentages.subscribeSavePercent : 0,
  subscribeSaveTenPercent: Number(stored.subscribeSaveTenPercent) > 0 ? fixedPromotionPercentages.subscribeSaveTenPercent : 0,
  fiveOrMorePercent: Number(stored.fiveOrMorePercent) > 0 ? fixedPromotionPercentages.fiveOrMorePercent : 0,
  tenOrMorePercent: Number(stored.tenOrMorePercent) > 0 ? fixedPromotionPercentages.tenOrMorePercent : 0,
  anyFivePercent: Number(stored.anyFivePercent) > 0 ? fixedPromotionPercentages.anyFivePercent : 0,
})

const initialProducts = (): ProductInput[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : null
    if (!Array.isArray(parsed) || parsed.length === 0) return [emptyProduct()]

    const normalized = parsed
      .filter((item): item is Partial<ProductInput> => typeof item === 'object' && item !== null)
      .map(normalizeProduct)

    return normalized.length > 0 ? normalized : [emptyProduct()]
  } catch {
    return [emptyProduct()]
  }
}

const money = (value: number) => currency.format(value)

export default function App() {
  const [products, setProducts] = useState<ProductInput[]>(initialProducts)
  const [compactOpen, setCompactOpen] = useState(false)
  const [copyFeedback, setCopyFeedback] = useState('')
  const order = useMemo(() => calculateOrder(products), [products])
  const compactItems = order.items.filter((item) => item.name.trim() || item.unitPrice > 0)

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

  const openCompactView = () => {
    setCopyFeedback('')
    setCompactOpen(true)
  }

  const copyCompactList = async () => {
    const text = [
      'Costos promedio unitarios',
      ...compactItems.map((item) => `${item.name.trim() || 'Producto sin nombre'}: ${money(item.netUnit)}`),
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback('Lista copiada al portapapeles.')
    } catch {
      setCopyFeedback('No se pudo copiar. Puedes tomar una captura de esta lista.')
    }
  }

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
          <button className="compact-button" type="button" onClick={openCompactView} disabled={compactItems.length === 0}>Ver lista compacta</button>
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

      {compactOpen && (
        <div className="modal-backdrop" onClick={() => setCompactOpen(false)}>
          <section className="compact-modal" role="dialog" aria-modal="true" aria-labelledby="compact-title" onClick={(event) => event.stopPropagation()}>
            <div className="compact-heading">
              <div><span className="eyebrow">Lista para captura</span><h2 id="compact-title">Costos promedio unitarios</h2></div>
              <button className="modal-close" type="button" onClick={() => setCompactOpen(false)} aria-label="Cerrar lista">Cerrar</button>
            </div>
            <div className="compact-list">
              {compactItems.map((item) => (
                <div className="compact-row" key={item.id}>
                  <span>{item.name.trim() || 'Producto sin nombre'}</span>
                  <strong>{money(item.netUnit)}</strong>
                </div>
              ))}
            </div>
            <div className="compact-footer">
              <button className="copy-button" type="button" onClick={copyCompactList}>Copiar lista</button>
              {copyFeedback && <span role="status">{copyFeedback}</span>}
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
