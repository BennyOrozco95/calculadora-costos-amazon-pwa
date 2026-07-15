export type ProductInput = {
  id: string
  name: string
  unitPrice: number
  quantity: number
  subscribeSavePercent: number
  subscribeSaveTenPercent: number
  fiveOrMorePercent: number
  tenOrMorePercent: number
  anyFivePercent: number
  fixedCouponPerUnit: number
  fixedCouponTotal: number
  percentCoupon: number
  threeForTwo: boolean
}

export type FixedPromotionField =
  | 'subscribeSavePercent'
  | 'subscribeSaveTenPercent'
  | 'fiveOrMorePercent'
  | 'tenOrMorePercent'
  | 'anyFivePercent'

export const fixedPromotionPercentages: Record<FixedPromotionField, number> = {
  subscribeSavePercent: 5,
  subscribeSaveTenPercent: 10,
  fiveOrMorePercent: 5,
  tenOrMorePercent: 5,
  anyFivePercent: 10,
}

export type DiscountKey =
  | 'couponPerUnit'
  | 'couponTotal'
  | 'couponPercent'
  | 'subscribeSave'
  | 'subscribeSaveTen'
  | 'fiveOrMore'
  | 'tenOrMore'
  | 'anyFive'
  | 'threeForTwo'

export type ProductCalculation = ProductInput & {
  subtotal: number
  discounts: Record<DiscountKey, number>
  totalDiscount: number
  netTotal: number
  netUnit: number
}

export const discountLabels: Record<DiscountKey, string> = {
  couponPerUnit: 'Cupón fijo por unidad',
  couponTotal: 'Cupón fijo total',
  couponPercent: 'Cupón porcentual',
  subscribeSave: 'Planea y Ahorra 5%',
  subscribeSaveTen: 'Planea y Ahorra 10%',
  fiveOrMore: '5 unidades o más',
  tenOrMore: '10 unidades o más',
  anyFive: '10% en cualquier 5',
  threeForTwo: 'Promoción 3x2',
}

const nonNegativeNumber = (value: number) => Math.max(0, Number(value) || 0)

/** Rounds monetary values to two decimal places, avoiding common floating point errors. */
export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100
const percentage = (base: number, value: number) => roundMoney(base * (nonNegativeNumber(value) / 100))

/**
 * Promotions are intentionally independent: every percentage applies to the
 * original subtotal, rather than to a previously discounted amount.
 */
export function calculateProduct(input: ProductInput): ProductCalculation {
  const unitPrice = nonNegativeNumber(input.unitPrice)
  const quantity = Math.floor(nonNegativeNumber(input.quantity))
  const subtotal = roundMoney(unitPrice * quantity)
  const discounts: Record<DiscountKey, number> = {
    couponPerUnit: roundMoney(nonNegativeNumber(input.fixedCouponPerUnit) * quantity),
    couponTotal: roundMoney(nonNegativeNumber(input.fixedCouponTotal)),
    couponPercent: percentage(subtotal, input.percentCoupon),
    subscribeSave: percentage(subtotal, input.subscribeSavePercent),
    subscribeSaveTen: percentage(subtotal, input.subscribeSaveTenPercent),
    fiveOrMore: percentage(subtotal, input.fiveOrMorePercent),
    tenOrMore: percentage(subtotal, input.tenOrMorePercent),
    anyFive: percentage(subtotal, input.anyFivePercent),
    threeForTwo: input.threeForTwo ? roundMoney(Math.floor(quantity / 3) * unitPrice) : 0,
  }
  const totalDiscount = roundMoney(Object.values(discounts).reduce((sum, value) => sum + value, 0))
  const netTotal = roundMoney(Math.max(0, subtotal - totalDiscount))

  return {
    ...input,
    unitPrice,
    quantity,
    subtotal,
    discounts,
    totalDiscount,
    netTotal,
    netUnit: quantity > 0 ? roundMoney(netTotal / quantity) : 0,
  }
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
