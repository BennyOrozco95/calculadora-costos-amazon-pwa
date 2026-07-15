import { describe, expect, it } from 'vitest'
import { calculateOrder, calculateProduct, fixedPromotionPercentages, roundMoney, type ProductInput } from './calculations'

const product = (overrides: Partial<ProductInput> = {}): ProductInput => ({
  id: '1', name: 'Producto', unitPrice: 100, quantity: 1,
  subscribeSavePercent: 0, subscribeSaveTenPercent: 0, fiveOrMorePercent: 0, tenOrMorePercent: 0, anyFivePercent: 0,
  fixedCouponPerUnit: 0, fixedCouponTotal: 0, percentCoupon: 0, threeForTwo: false, ...overrides,
})

describe('cálculos de promociones', () => {
  it('define los porcentajes fijos de las promociones seleccionables', () => {
    expect(fixedPromotionPercentages).toEqual({
      subscribeSavePercent: 5,
      subscribeSaveTenPercent: 10,
      fiveOrMorePercent: 5,
      tenOrMorePercent: 5,
      anyFivePercent: 10,
    })
  })
  it('calcula descuentos porcentuales independientes sobre el subtotal base', () => {
    const result = calculateProduct(product({ quantity: 5, subscribeSavePercent: 5, subscribeSaveTenPercent: 10, fiveOrMorePercent: 5 }))
    expect(result.discounts.subscribeSave).toBe(25)
    expect(result.discounts.subscribeSaveTen).toBe(50)
    expect(result.discounts.fiveOrMore).toBe(25)
    expect(result.netTotal).toBe(400)
  })
  it('calcula Planea y Ahorra', () => expect(calculateProduct(product({ subscribeSavePercent: 5 })).discounts.subscribeSave).toBe(5))
  it('calcula Planea y Ahorra 10%', () => expect(calculateProduct(product({ subscribeSaveTenPercent: 10 })).discounts.subscribeSaveTen).toBe(10))
  it('calcula el descuento de 5 unidades o más', () => expect(calculateProduct(product({ fiveOrMorePercent: 5 })).discounts.fiveOrMore).toBe(5))
  it('calcula el descuento de 10 unidades o más', () => expect(calculateProduct(product({ tenOrMorePercent: 5 })).discounts.tenOrMore).toBe(5))
  it('calcula 10% en cualquier 5', () => expect(calculateProduct(product({ anyFivePercent: 10 })).discounts.anyFive).toBe(10))
  it('calcula promoción 3x2', () => expect(calculateProduct(product({ quantity: 9, threeForTwo: true })).discounts.threeForTwo).toBe(300))
  it('calcula cupón fijo por unidad', () => expect(calculateProduct(product({ quantity: 3, fixedCouponPerUnit: 12 })).discounts.couponPerUnit).toBe(36))
  it('calcula cupón fijo total', () => expect(calculateProduct(product({ quantity: 3, fixedCouponTotal: 12 })).discounts.couponTotal).toBe(12))
  it('calcula cupón porcentual', () => expect(calculateProduct(product({ percentCoupon: 15 })).discounts.couponPercent).toBe(15))
  it('redondea correctamente a centavos', () => expect(roundMoney(1.005)).toBe(1.01))
  it('calcula costo neto total y promedio unitario', () => {
    const result = calculateProduct(product({ quantity: 3, fixedCouponPerUnit: 28.68, subscribeSavePercent: 5, fiveOrMorePercent: 5, tenOrMorePercent: 5, unitPrice: 94 }))
    expect(result.netTotal).toBe(153.66); expect(result.netUnit).toBe(51.22)
  })
  it('valida la orden real obligatoria y el total general', () => {
    const shared = { unitPrice: 94, quantity: 3, fixedCouponPerUnit: 28.68, subscribeSavePercent: 5, fiveOrMorePercent: 5, tenOrMorePercent: 5 }
    const order = calculateOrder([product({ ...shared, id: '1', name: 'New Mix Vampiro 2 L' }), product({ ...shared, id: '2', name: 'New Mix Paloma 2 L' }), product({ id: '3', name: 'Cloralex El Rendidor 3.7 L', unitPrice: 46.9, quantity: 9, threeForTwo: true, fiveOrMorePercent: 5, tenOrMorePercent: 5 })])
    expect(order.items[0].totalDiscount).toBe(128.34); expect(order.items[2].netTotal).toBe(239.18); expect(order.items[2].netUnit).toBe(26.58)
    expect(order.subtotal).toBe(986.1); expect(order.discount).toBe(439.6); expect(order.netTotal).toBe(546.5)
  })
  it('valida el caso 10% en cualquier 5', () => {
    const result = calculateProduct(product({ quantity: 5, subscribeSaveTenPercent: 10, fiveOrMorePercent: 5, tenOrMorePercent: 5, anyFivePercent: 10 }))
    expect(result.subtotal).toBe(500); expect(result.totalDiscount).toBe(150); expect(result.netTotal).toBe(350); expect(result.netUnit).toBe(70)
  })
})
