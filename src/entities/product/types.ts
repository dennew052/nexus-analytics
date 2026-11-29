export type ProductCategory =
  | 'SaaS Subscriptions'
  | 'Enterprise Licenses'
  | 'Cloud Add-ons'
  | 'Consulting Services'

export interface Product {
  id: string
  name: string
  sku: string
  category: ProductCategory
  price: number
  salesCount: number
  revenue: number
  growthPercent: number
}
