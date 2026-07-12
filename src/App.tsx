import { useEffect, useMemo, useState } from 'react'
import { ProductCard } from './components/ProductCard'
import { calculateOrder, type ProductInput } from './lib/calculations'
import './styles.css'

const emptyProduct = (): ProductInput => ({ id: crypto.randomUUID(), name: '', unitPrice: 0, quantity: 1, subscribeSavePercent: 0, fiveOrMorePercent: 0, tenOrMorePercent: 0, anyFivePercent: 0, fixedCouponPerUnit: 0, fixedCouponTotal: 0, percentCoupon: 0, threeForTwo: false })
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const initial = (): ProductInput[] => { try { const stored = localStorage.getItem('amazon-costs-products'); return stored ? JSON.parse(stored) : [emptyProduct()] } catch { return [emptyProduct()] } }

export default function App() {
  const [products, setProducts] = useState<ProductInput[]>(initial)
  const order = useMemo(() => calculateOrder(products), [products])
  useEffect(() => localStorage.setItem('amazon-costs-products', JSON.stringify(products)), [products])
  const update = (product: ProductInput) => setProducts((current) => current.map((item) => item.id === product.id ? product : item))
  return <main>
    <header><span className="eyebrow">Herramienta personal</span><h1>Calculadora de costos Amazon</h1><p>Calcula el costo neto real de tu orden con promociones acumulables.</p></header>
    <section className="notice"><strong>Regla de cálculo:</strong> los descuentos son independientes y se calculan sobre el subtotal original de cada producto. Los datos se guardan solo en este dispositivo.</section>
    <section className="editor">
      {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} onChange={update} onRemove={() => setProducts((items) => items.length > 1 ? items.filter((item) => item.id !== product.id) : items)} />)}
      <button className="add" onClick={() => setProducts((items) => [...items, emptyProduct()])}>+ Agregar producto</button>
    </section>
    <section className="results"><h2>Resumen de la orden</h2>
      {order.items.map((item) => <div className="result-item" key={item.id}><div><strong>{item.name || 'Producto sin nombre'}</strong><span>{item.quantity} × {currency.format(item.unitPrice)}</span></div><div className="result-values"><span>Subtotal {currency.format(item.subtotal)}</span><span className="discount">Descuento −{currency.format(item.totalDiscount)}</span><strong>{currency.format(item.netTotal)}</strong><small>Promedio unitario: {currency.format(item.netUnit)}</small></div></div>)}
      <div className="grand-total"><span><small>Subtotal original</small>{currency.format(order.subtotal)}</span><span><small>Descuento total</small>−{currency.format(order.discount)}</span><strong><small>Costo neto total</small>{currency.format(order.netTotal)}</strong></div>
    </section>
  </main>
}
