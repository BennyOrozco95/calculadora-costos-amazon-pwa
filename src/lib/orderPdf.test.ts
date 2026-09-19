import { describe, expect, it } from 'vitest'
import { calculateOrder, type ProductInput } from './calculations'
import { buildOrderPdf, formatOrderDate } from './orderPdf'

const product = (id: string, name: string): ProductInput => ({
  id,
  name,
  unitPrice: 100,
  quantity: 3,
  subscribeSavePercent: 5,
  subscribeSaveTenPercent: 0,
  fiveOrMorePercent: 0,
  tenOrMorePercent: 0,
  anyFivePercent: 0,
  fixedCouponPerUnit: 10,
  fixedCouponTotal: 0,
  percentCoupon: 0,
  threeForTwo: false,
})

describe('reporte PDF del pedido', () => {
  it('genera un PDF válido con el resumen y el detalle', () => {
    const order = calculateOrder([product('1', 'Café de prueba')])
    const bytes = buildOrderPdf({ date: new Date(2026, 8, 18), items: order.items, subtotal: order.subtotal, discount: order.discount, netTotal: order.netTotal })
    const source = String.fromCharCode(...bytes)

    expect(source.startsWith('%PDF-1.4')).toBe(true)
    expect(source).toContain('/Type /Catalog')
    expect(source).toContain('<2438352e3030>')
    expect(source).toContain('%%EOF')
  })

  it('agrega páginas cuando el pedido es largo', () => {
    const order = calculateOrder(Array.from({ length: 24 }, (_, index) => product(String(index), `Producto ${index + 1} con un nombre suficientemente descriptivo`)))
    const bytes = buildOrderPdf({ date: new Date(2026, 8, 18), items: order.items, subtotal: order.subtotal, discount: order.discount, netTotal: order.netTotal })
    const source = String.fromCharCode(...bytes)
    const pageCount = Number(source.match(/\/Type \/Pages \/Kids \[[^\]]+\] \/Count (\d+)/)?.[1])

    expect(pageCount).toBeGreaterThan(1)
  })

  it('formatea la fecha en español', () => {
    expect(formatOrderDate(new Date(2026, 8, 18))).toContain('2026')
  })
})
