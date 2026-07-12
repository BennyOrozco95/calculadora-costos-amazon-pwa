export type ProductInput = {
  id: string
  name: string
  unitPrice: number
  quantity: number
  subscribeSavePercent: number
  fiveOrMorePercent: number
  tenOrMorePercent: number
  anyFivePercent: number
  fixedCouponPerUnit: number
  fixedCouponTotal: number
  percentCoupon: number
  threeForTwo: boolean
}

export type ProductCalculation = ProductInput & {
  subtotal: number
  discounts: {
    couponPerUnit: number
    couponTotal: number
    couponPercent: number
    subscribeSave: number
    fiveOrMore: number
    tenOrMore: number
    anyFive: number
    threeForTwo: number
  }
  totalDiscount: number
  netTotal: number
  netUnit: number
}

export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100
const percentage = (base: number, value: number) => roundMoney(base * (value / 100))

/** All percentage discounts are independent and are calculated from the original subtotal. */
export function calculateProduct(input: ProductInput): ProductCalculation {
  const unitPrice = Math.max(0, Number(input.unitPrice) || 0)
  const quantity = Math.max(0, Math.floor(Number(input.quantity) || 0))
  const subtotal = roundMoney(unitPrice * quantity)
  const discounts = {
    couponPerUnit: roundMoney(Math.max(0, input.fixedCouponPerUnit || 0) * quantity),
    couponTotal: roundMoney(Math.max(0, input.fixedCouponTotal || 0)),
    couponPercent: percentage(subtotal, Math.max(0, input.percentCoupon || 0)),
    subscribeSave: percentage(subtotal, Math.max(0, input.subscribeSavePercent || 0)),
    fiveOrMore: percentage(subtotal, Math.max(0, input.fiveOrMorePercent || 0)),
    tenOrMore: percentage(subtotal, Math.max(0, input.tenOrMorePercent || 0)),
    anyFive: percentage(subtotal, Math.max(0, input.anyFivePercent || 0)),
    threeForTwo: input.threeForTwo ? roundMoney(Math.floor(quantity / 3) * unitPrice) : 0,
  }
  const totalDiscount = roundMoney(Object.values(discounts).reduce((sum, value) => sum + value, 0))
  const netTotal = roundMoney(Math.max(0, subtotal - totalDiscount))
  return { ...input, unitPrice, quantity, subtotal, discounts, totalDiscount, netTotal, netUnit: quantity ? roundMoney(netTotal / quantity) : 0 }
}

export function calculateOrder(products: ProductInput[]) {
  const items = products.map(calculateProduct)
  return {
    items,
    subtotal: roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0)),
    discount: roundMoney(items.reduce((sum, item) => sum + item.totalDiscount, 0)),
    netTotal: roundMoney(items.reduce((sum, item) => sum + item.netTotal, 0)),
  }
}
