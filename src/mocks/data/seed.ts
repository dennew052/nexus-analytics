import type { Product, ProductCategory } from '@/entities/product/types'
import type {
  PaymentMethod,
  StatusHistoryEntry,
  Transaction,
  TransactionStatus,
} from '@/entities/transaction/types'
import type { User, UserRole, UserStatus } from '@/entities/user/types'
import type { ActivityEvent } from '@/shared/api/types'
import { faker } from '@faker-js/faker'

function getTodayReference(): Date {
  const date = new Date()
  date.setUTCHours(12, 0, 0, 0)
  return date
}

const REFERENCE_DATE = getTodayReference()

const CATEGORIES: ProductCategory[] = [
  'SaaS Subscriptions',
  'Enterprise Licenses',
  'Cloud Add-ons',
  'Consulting Services',
]

export const CATEGORY_COLORS: Record<ProductCategory, string> = {
  'SaaS Subscriptions': '#6366f1',
  'Enterprise Licenses': '#8b5cf6',
  'Cloud Add-ons': '#10b981',
  'Consulting Services': '#f59e0b',
}

const PRODUCT_CATALOG: Array<{ name: string; category: ProductCategory; price: number }> = [
  { name: 'Nexus Core Pro', category: 'SaaS Subscriptions', price: 149 },
  { name: 'Nexus Growth Plan', category: 'SaaS Subscriptions', price: 299 },
  { name: 'Nexus Starter Monthly', category: 'SaaS Subscriptions', price: 49 },
  { name: 'Nexus Team Workspace', category: 'SaaS Subscriptions', price: 499 },
  { name: 'Nexus Business Annual', category: 'SaaS Subscriptions', price: 1290 },
  { name: 'Nexus AI Copilot Seat', category: 'SaaS Subscriptions', price: 89 },
  { name: 'Enterprise Data Suite', category: 'Enterprise Licenses', price: 2499 },
  { name: 'Global SSO & SAML Pack', category: 'Enterprise Licenses', price: 1450 },
  { name: 'Unlimited Seats License', category: 'Enterprise Licenses', price: 4900 },
  { name: 'Dedicated VPC Cluster', category: 'Enterprise Licenses', price: 3200 },
  { name: 'Audit & Compliance Vault', category: 'Enterprise Licenses', price: 1800 },
  { name: 'Enterprise SLA 99.99%', category: 'Enterprise Licenses', price: 2100 },
  { name: 'Real-Time Stream Add-on', category: 'Cloud Add-ons', price: 199 },
  { name: '10TB Warehouse Storage', category: 'Cloud Add-ons', price: 349 },
  { name: 'Custom Webhook Engine', category: 'Cloud Add-ons', price: 129 },
  { name: 'Edge Analytics CDN', category: 'Cloud Add-ons', price: 249 },
  { name: 'BI Connector Bundle', category: 'Cloud Add-ons', price: 179 },
  { name: 'ML Forecasting Module', category: 'Cloud Add-ons', price: 599 },
  { name: 'Architecture Onboarding', category: 'Consulting Services', price: 1500 },
  { name: 'Data Migration Sprint', category: 'Consulting Services', price: 2800 },
  { name: 'Custom Dashboard Design', category: 'Consulting Services', price: 950 },
  { name: 'Security Penetration Audit', category: 'Consulting Services', price: 3500 },
  { name: 'Executive BI Workshop', category: 'Consulting Services', price: 1200 },
  { name: 'Dedicated TAM Support', category: 'Consulting Services', price: 2200 },
]

const COUNTRIES = [
  { name: 'United States', code: 'US', weight: 34 },
  { name: 'Germany', code: 'DE', weight: 16 },
  { name: 'United Kingdom', code: 'GB', weight: 14 },
  { name: 'Canada', code: 'CA', weight: 10 },
  { name: 'France', code: 'FR', weight: 8 },
  { name: 'Netherlands', code: 'NL', weight: 6 },
  { name: 'Australia', code: 'AU', weight: 6 },
  { name: 'Singapore', code: 'SG', weight: 6 },
]

export interface MockDatabase {
  users: User[]
  products: Product[]
  transactions: Transaction[]
  activities: ActivityEvent[]
}

export function createMockDatabase(referenceDate: Date = getTodayReference()): MockDatabase {
  faker.seed(20260401)
  faker.setDefaultRefDate(referenceDate)

  // 1. Products (24 products)
  const products: Product[] = PRODUCT_CATALOG.map((item, idx) => ({
    id: `PROD-${String(idx + 1).padStart(3, '0')}`,
    name: item.name,
    sku: `NX-${item.category.slice(0, 3).toUpperCase()}-${100 + idx}`,
    category: item.category,
    price: item.price,
    salesCount: 0,
    revenue: 0,
    growthPercent: Number(faker.number.float({ min: -8.5, max: 34.5, fractionDigits: 1 }).toFixed(1)),
  }))

  // 2. Users (120 users)
  const roles: UserRole[] = ['admin', 'analyst', 'editor', 'viewer']
  const roleWeights = [0.1, 0.25, 0.3, 0.35]
  const statuses: UserStatus[] = ['active', 'inactive', 'pending']
  const statusWeights = [0.76, 0.14, 0.1]

  const pickWeighted = <T,>(items: T[], weights: number[]): T => {
    const r = faker.number.float({ min: 0, max: 1 })
    let acc = 0
    for (let i = 0; i < items.length; i++) {
      acc += weights[i]!
      if (r <= acc) return items[i]!
    }
    return items[items.length - 1]!
  }

  const users: User[] = Array.from({ length: 120 }, (_, idx) => {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const fullName = `${firstName} ${lastName}`
    const registeredDate = faker.date.between({
      from: new Date(referenceDate.getTime() - 365 * 24 * 60 * 60 * 1000),
      to: new Date(referenceDate.getTime() - 2 * 24 * 60 * 60 * 1000),
    })
    const lastActiveDate = faker.date.between({
      from: registeredDate,
      to: referenceDate,
    })
    const countryObj = faker.helpers.arrayElement(COUNTRIES)

    return {
      id: `USR-${String(idx + 1).padStart(4, '0')}`,
      fullName,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      avatar: '',
      role: pickWeighted(roles, roleWeights),
      status: pickWeighted(statuses, statusWeights),
      company: faker.company.name(),
      country: countryObj.name,
      registeredAt: registeredDate.toISOString(),
      lastActiveAt: lastActiveDate.toISOString(),
      totalTransactions: 0,
      totalSpent: 0,
    }
  })

  // 3. Transactions (320 transactions over the last 365 days)
  const txStatuses: TransactionStatus[] = ['completed', 'pending', 'failed', 'refunded']
  const txStatusWeights = [0.74, 0.12, 0.08, 0.06]
  const paymentMethods: PaymentMethod[] = ['credit_card', 'stripe', 'wire_transfer', 'paypal']

  const transactions: Transaction[] = Array.from({ length: 320 }, (_, idx) => {
    const user = faker.helpers.arrayElement(users)
    const primaryProduct = faker.helpers.arrayElement(products)
    const quantity = faker.number.int({ min: 1, max: 3 })
    const itemTotal = primaryProduct.price * quantity

    // Optional second item on ~25% of orders
    const hasSecond = faker.number.float({ min: 0, max: 1 }) < 0.25
    const secondProduct = hasSecond ? faker.helpers.arrayElement(products) : null
    const secondQty = secondProduct ? 1 : 0
    const secondTotal = secondProduct ? secondProduct.price * secondQty : 0

    const amount = itemTotal + secondTotal
    const status = pickWeighted(txStatuses, txStatusWeights)
    const txDate = faker.date.between({
      from: new Date(Math.max(new Date(user.registeredAt).getTime(), referenceDate.getTime() - 365 * 24 * 60 * 60 * 1000)),
      to: referenceDate,
    })

    const items = [
      {
        productId: primaryProduct.id,
        productName: primaryProduct.name,
        category: primaryProduct.category,
        quantity,
        unitPrice: primaryProduct.price,
        total: itemTotal,
      },
      ...(secondProduct
        ? [
            {
              productId: secondProduct.id,
              productName: secondProduct.name,
              category: secondProduct.category,
              quantity: secondQty,
              unitPrice: secondProduct.price,
              total: secondTotal,
            },
          ]
        : []),
    ]

    const statusHistory: StatusHistoryEntry[] = [
      {
        status: 'pending',
        timestamp: new Date(txDate.getTime() - 1000 * 60 * 15).toISOString(),
        note: 'Order initiated by customer',
      },
    ]

    if (status !== 'pending') {
      statusHistory.push({
        status: status === 'refunded' ? 'completed' : status,
        timestamp: txDate.toISOString(),
        note:
          status === 'failed'
            ? 'Payment authorization declined'
            : 'Payment verified and settled',
      })
    }

    if (status === 'refunded') {
      statusHistory.push({
        status: 'refunded',
        timestamp: new Date(Math.min(referenceDate.getTime(), txDate.getTime() + 1000 * 60 * 60 * 48)).toISOString(),
        note: 'Full refund processed per customer request',
      })
    }

    // Update user and product aggregates consistently
    if (status === 'completed') {
      user.totalTransactions += 1
      user.totalSpent += amount
      primaryProduct.salesCount += quantity
      primaryProduct.revenue += itemTotal
      if (secondProduct) {
        secondProduct.salesCount += secondQty
        secondProduct.revenue += secondTotal
      }
    } else if (status === 'pending') {
      user.totalTransactions += 1
    }

    return {
      id: `TRX-${String(10001 + idx)}`,
      userId: user.id,
      customerName: user.fullName,
      customerEmail: user.email,
      customerAvatar: user.avatar,
      productId: primaryProduct.id,
      productName: primaryProduct.name,
      category: primaryProduct.category,
      date: txDate.toISOString(),
      paymentMethod: faker.helpers.arrayElement(paymentMethods),
      amount,
      status,
      items,
      statusHistory,
    }
  })

  // Sort transactions newest first
  transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  // 4. Activity feed derived from recent real transactions & users
  const activities: ActivityEvent[] = []
  const recentTx = transactions.slice(0, 12)
  for (const tx of recentTx) {
    if (tx.status === 'completed') {
      activities.push({
        id: `ACT-${tx.id}`,
        type: 'transaction_completed',
        title: `Payment received from ${tx.customerName}`,
        description: `${tx.productName} — $${tx.amount.toLocaleString('en-US')}`,
        timestamp: tx.date,
        actorName: tx.customerName,
        actorAvatar: tx.customerAvatar,
        entityId: tx.id,
      })
    } else if (tx.status === 'refunded') {
      activities.push({
        id: `ACT-${tx.id}`,
        type: 'transaction_refunded',
        title: `Refund issued to ${tx.customerName}`,
        description: `${tx.id} — $${tx.amount.toLocaleString('en-US')}`,
        timestamp: tx.date,
        actorName: tx.customerName,
        actorAvatar: tx.customerAvatar,
        entityId: tx.id,
      })
    } else {
      activities.push({
        id: `ACT-${tx.id}`,
        type: 'status_changed',
        title: `Order ${tx.id} marked as ${tx.status}`,
        description: `${tx.customerName} — ${tx.productName}`,
        timestamp: tx.date,
        actorName: tx.customerName,
        actorAvatar: tx.customerAvatar,
        entityId: tx.id,
      })
    }
  }

  const newestUsers = [...users]
    .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime())
    .slice(0, 6)
  for (const u of newestUsers) {
    activities.push({
      id: `ACT-${u.id}`,
      type: 'new_user',
      title: `New user joined: ${u.fullName}`,
      description: `${u.company} (${u.role})`,
      timestamp: u.registeredAt,
      actorName: u.fullName,
      actorAvatar: u.avatar,
      entityId: u.id,
    })
  }

  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  return { users, products, transactions, activities }
}

export { CATEGORIES, COUNTRIES, REFERENCE_DATE }
