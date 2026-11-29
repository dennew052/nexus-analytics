import type { ProductCategory } from '@/entities/product/types'
import type { Transaction, TransactionStatus } from '@/entities/transaction/types'
import type { CreateUserPayload, UpdateUserPayload, User } from '@/entities/user/types'
import type {
  AnalyticsResponse,
  DashboardOverviewResponse,
  DashboardRevenueResponse,
  RevenueGranularity,
  RevenuePoint,
  UpdateTransactionPayload,
} from '@/shared/api/types'
import { calcPercentChange } from '@/shared/lib/utils'
import { delay, http, HttpResponse } from 'msw'
import {
  CATEGORIES,
  CATEGORY_COLORS,
  COUNTRIES,
  createMockDatabase,
  REFERENCE_DATE,
  type MockDatabase,
} from '../data/seed'

let db: MockDatabase = createMockDatabase()

export function resetMockDatabase() {
  db = createMockDatabase()
}

const API_DELAY = import.meta.env.MODE === 'test' ? 0 : 180

function parseDateRange(fromParam?: string | null, toParam?: string | null) {
  const to = toParam ? new Date(`${toParam}T23:59:59.999Z`) : new Date(REFERENCE_DATE)
  const from = fromParam
    ? new Date(`${fromParam}T00:00:00.000Z`)
    : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000)

  const durationMs = Math.max(24 * 60 * 60 * 1000, to.getTime() - from.getTime())
  const prevTo = new Date(from.getTime() - 1)
  const prevFrom = new Date(prevTo.getTime() - durationMs)

  return { from, to, prevFrom, prevTo }
}

function inRange(isoDate: string, from: Date, to: Date): boolean {
  const t = new Date(isoDate).getTime()
  return t >= from.getTime() && t <= to.getTime()
}

function buildSparkline(values: number[], buckets = 8): number[] {
  if (values.length === 0) return Array.from({ length: buckets }, () => 0)
  return values.slice(-buckets)
}

export const handlers = [
  // 1. Dashboard Overview
  http.get('/api/dashboard/overview', async ({ request }) => {
    await delay(API_DELAY)
    const url = new URL(request.url)
    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json({ message: 'Simulated server error' }, { status: 500 })
    }

    const { from, to, prevFrom, prevTo } = parseDateRange(
      url.searchParams.get('from'),
      url.searchParams.get('to'),
    )

    const currentCompleted = db.transactions.filter(
      (t) => t.status === 'completed' && inRange(t.date, from, to),
    )
    const prevCompleted = db.transactions.filter(
      (t) => t.status === 'completed' && inRange(t.date, prevFrom, prevTo),
    )

    const currentAllTx = db.transactions.filter((t) => inRange(t.date, from, to))
    const prevAllTx = db.transactions.filter((t) => inRange(t.date, prevFrom, prevTo))

    const totalRevenue = currentCompleted.reduce((sum, t) => sum + t.amount, 0)
    const prevRevenue = prevCompleted.reduce((sum, t) => sum + t.amount, 0)

    const newUsersCount = db.users.filter((u) => inRange(u.registeredAt, from, to)).length
    const prevNewUsersCount = db.users.filter((u) => inRange(u.registeredAt, prevFrom, prevTo)).length
    const totalUsers = db.users.filter((u) => new Date(u.registeredAt) <= to).length

    const conversionRate =
      currentAllTx.length > 0 ? (currentCompleted.length / currentAllTx.length) * 100 : 0
    const prevConversionRate =
      prevAllTx.length > 0 ? (prevCompleted.length / prevAllTx.length) * 100 : 0

    const aov = currentCompleted.length > 0 ? totalRevenue / currentCompleted.length : 0
    const prevAov = prevCompleted.length > 0 ? prevRevenue / prevCompleted.length : 0

    // Sparklines grouped into 8 time buckets across the selected range
    const bucketCount = 8
    const stepMs = (to.getTime() - from.getTime()) / bucketCount
    const revSpark: number[] = []
    const usersSpark: number[] = []
    const convSpark: number[] = []
    const aovSpark: number[] = []

    for (let i = 0; i < bucketCount; i++) {
      const bStart = new Date(from.getTime() + i * stepMs)
      const bEnd = new Date(from.getTime() + (i + 1) * stepMs)
      const bTx = currentAllTx.filter((t) => inRange(t.date, bStart, bEnd))
      const bCompleted = bTx.filter((t) => t.status === 'completed')
      const bRev = bCompleted.reduce((s, t) => s + t.amount, 0)
      const bUsers = db.users.filter((u) => new Date(u.registeredAt) <= bEnd).length

      revSpark.push(Math.round(bRev))
      usersSpark.push(bUsers)
      convSpark.push(bTx.length > 0 ? Number(((bCompleted.length / bTx.length) * 100).toFixed(1)) : 0)
      aovSpark.push(bCompleted.length > 0 ? Math.round(bRev / bCompleted.length) : 0)
    }

    // Revenue by category
    const categoryTotals = new Map<ProductCategory, number>()
    for (const cat of CATEGORIES) categoryTotals.set(cat, 0)
    for (const tx of currentCompleted) {
      for (const item of tx.items) {
        const cat = item.category as ProductCategory
        categoryTotals.set(cat, (categoryTotals.get(cat) ?? 0) + item.total)
      }
    }

    const catSum = Array.from(categoryTotals.values()).reduce((s, v) => s + v, 0)
    const revenueByCategory = CATEGORIES.map((cat) => {
      const amount = categoryTotals.get(cat) ?? 0
      return {
        category: cat,
        amount,
        percent: catSum > 0 ? Number(((amount / catSum) * 100).toFixed(1)) : 0,
        color: CATEGORY_COLORS[cat],
      }
    })

    // Top products within period
    const productStats = new Map<string, { sales: number; revenue: number }>()
    for (const tx of currentCompleted) {
      for (const item of tx.items) {
        const prev = productStats.get(item.productId) ?? { sales: 0, revenue: 0 }
        productStats.set(item.productId, {
          sales: prev.sales + item.quantity,
          revenue: prev.revenue + item.total,
        })
      }
    }

    const topProducts = db.products
      .map((p) => {
        const st = productStats.get(p.id)
        return {
          ...p,
          salesCount: st?.sales ?? 0,
          revenue: st?.revenue ?? 0,
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    const response: DashboardOverviewResponse = {
      kpis: {
        totalRevenue: {
          value: totalRevenue,
          previousValue: prevRevenue,
          changePercent: Number(calcPercentChange(totalRevenue, prevRevenue).toFixed(1)),
          sparkline: buildSparkline(revSpark),
        },
        totalUsers: {
          value: totalUsers,
          previousValue: Math.max(0, totalUsers - newUsersCount + prevNewUsersCount),
          changePercent: Number(calcPercentChange(newUsersCount, Math.max(1, prevNewUsersCount)).toFixed(1)),
          sparkline: buildSparkline(usersSpark),
        },
        conversionRate: {
          value: Number(conversionRate.toFixed(1)),
          previousValue: Number(prevConversionRate.toFixed(1)),
          changePercent: Number(calcPercentChange(conversionRate, prevConversionRate).toFixed(1)),
          sparkline: buildSparkline(convSpark),
        },
        averageOrderValue: {
          value: Math.round(aov),
          previousValue: Math.round(prevAov),
          changePercent: Number(calcPercentChange(aov, prevAov).toFixed(1)),
          sparkline: buildSparkline(aovSpark),
        },
      },
      revenueByCategory,
      recentTransactions: db.transactions.slice(0, 6),
      topProducts,
      activityFeed: db.activities.slice(0, 8),
    }

    return HttpResponse.json(response)
  }),

  // 2. Dashboard Revenue Time Series
  http.get('/api/dashboard/revenue', async ({ request }) => {
    await delay(API_DELAY)
    const url = new URL(request.url)
    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json({ message: 'Failed to load revenue data' }, { status: 500 })
    }

    const granularity = (url.searchParams.get('granularity') ?? 'daily') as RevenueGranularity
    const { from, to, prevFrom } = parseDateRange(
      url.searchParams.get('from'),
      url.searchParams.get('to'),
    )

    const totalMs = to.getTime() - from.getTime()
    const bucketCount = granularity === 'monthly' ? 12 : granularity === 'weekly' ? 12 : 14
    const stepMs = totalMs / bucketCount

    const points: RevenuePoint[] = []
    let totalCurrent = 0
    let totalPrevious = 0

    for (let i = 0; i < bucketCount; i++) {
      const bStart = new Date(from.getTime() + i * stepMs)
      const bEnd = new Date(from.getTime() + (i + 1) * stepMs)
      const pStart = new Date(prevFrom.getTime() + i * stepMs)
      const pEnd = new Date(prevFrom.getTime() + (i + 1) * stepMs)

      const curTx = db.transactions.filter(
        (t) => t.status === 'completed' && inRange(t.date, bStart, bEnd),
      )
      const prevTx = db.transactions.filter(
        (t) => t.status === 'completed' && inRange(t.date, pStart, pEnd),
      )

      const curVal = curTx.reduce((s, t) => s + t.amount, 0)
      const prevVal = prevTx.reduce((s, t) => s + t.amount, 0)
      totalCurrent += curVal
      totalPrevious += prevVal

      const label =
        granularity === 'monthly'
          ? bEnd.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
          : bEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

      points.push({
        date: bEnd.toISOString().slice(0, 10),
        label,
        current: Math.round(curVal),
        previous: Math.round(prevVal),
        orders: curTx.length,
      })
    }

    const response: DashboardRevenueResponse = {
      granularity,
      points,
      totalCurrent,
      totalPrevious,
    }

    return HttpResponse.json(response)
  }),

  // 3. Analytics
  http.get('/api/analytics', async ({ request }) => {
    await delay(API_DELAY)
    const url = new URL(request.url)
    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json({ message: 'Analytics service error' }, { status: 500 })
    }

    const category = url.searchParams.get('category') ?? 'all'
    const productId = url.searchParams.get('productId') ?? 'all'
    const { from, to, prevFrom, prevTo } = parseDateRange(
      url.searchParams.get('from'),
      url.searchParams.get('to'),
    )

    const filterTx = (tx: Transaction) => {
      if (category !== 'all' && tx.category !== category) return false
      if (productId !== 'all' && !tx.items.some((i) => i.productId === productId)) return false
      return true
    }

    const curAll = db.transactions.filter((t) => inRange(t.date, from, to) && filterTx(t))
    const prevAll = db.transactions.filter((t) => inRange(t.date, prevFrom, prevTo) && filterTx(t))

    const curCompleted = curAll.filter((t) => t.status === 'completed')
    const prevCompleted = prevAll.filter((t) => t.status === 'completed')

    const revenue = curCompleted.reduce((s, t) => s + t.amount, 0)
    const previousRevenue = prevCompleted.reduce((s, t) => s + t.amount, 0)

    const newUsers = db.users.filter((u) => inRange(u.registeredAt, from, to)).length
    const previousNewUsers = db.users.filter((u) => inRange(u.registeredAt, prevFrom, prevTo)).length

    const conversionRate = curAll.length > 0 ? Number(((curCompleted.length / curAll.length) * 100).toFixed(1)) : 0
    const previousConversionRate =
      prevAll.length > 0 ? Number(((prevCompleted.length / prevAll.length) * 100).toFixed(1)) : 0

    // Revenue & User growth over 10 intervals
    const intervals = 10
    const stepMs = (to.getTime() - from.getTime()) / intervals
    const revenueOverTime: AnalyticsResponse['revenueOverTime'] = []
    const userGrowth: AnalyticsResponse['userGrowth'] = []

    for (let i = 0; i < intervals; i++) {
      const bStart = new Date(from.getTime() + i * stepMs)
      const bEnd = new Date(from.getTime() + (i + 1) * stepMs)
      const pStart = new Date(prevFrom.getTime() + i * stepMs)
      const pEnd = new Date(prevFrom.getTime() + (i + 1) * stepMs)

      const label = bEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      const bRev = curCompleted
        .filter((t) => inRange(t.date, bStart, bEnd))
        .reduce((s, t) => s + t.amount, 0)
      const pRev = prevCompleted
        .filter((t) => inRange(t.date, pStart, pEnd))
        .reduce((s, t) => s + t.amount, 0)

      revenueOverTime.push({
        date: label,
        revenue: Math.round(bRev),
        previousRevenue: Math.round(pRev),
      })

      const totalU = db.users.filter((u) => new Date(u.registeredAt) <= bEnd).length
      const newU = db.users.filter((u) => inRange(u.registeredAt, bStart, bEnd)).length
      const activeU = db.users.filter((u) => inRange(u.lastActiveAt, bStart, bEnd)).length
      userGrowth.push({
        date: label,
        totalUsers: totalU,
        newUsers: newU,
        activeUsers: activeU,
      })
    }

    // Conversion funnel scaled to current completed transactions
    const baseCompleted = Math.max(10, curCompleted.length)
    const conversionFunnel = [
      { stage: 'Visitors', users: baseCompleted * 14, rate: 100 },
      { stage: 'Sign-ups', users: Math.round(baseCompleted * 5.2), rate: 37.1 },
      { stage: 'Product Trial', users: Math.round(baseCompleted * 2.6), rate: 18.6 },
      { stage: 'Checkout Started', users: Math.round(baseCompleted * 1.35), rate: 9.6 },
      { stage: 'Paid Conversion', users: baseCompleted, rate: Number(((baseCompleted / (baseCompleted * 14)) * 100).toFixed(1)) },
    ]

    // Traffic sources
    const trafficSources = [
      { source: 'Organic Search', visitors: Math.round(baseCompleted * 5.4), conversions: Math.round(baseCompleted * 0.38), revenue: Math.round(revenue * 0.36), color: '#6366f1' },
      { source: 'Direct', visitors: Math.round(baseCompleted * 3.1), conversions: Math.round(baseCompleted * 0.26), revenue: Math.round(revenue * 0.27), color: '#8b5cf6' },
      { source: 'Referral & Partners', visitors: Math.round(baseCompleted * 2.4), conversions: Math.round(baseCompleted * 0.19), revenue: Math.round(revenue * 0.20), color: '#10b981' },
      { source: 'Paid Ads', visitors: Math.round(baseCompleted * 1.9), conversions: Math.round(baseCompleted * 0.11), revenue: Math.round(revenue * 0.11), color: '#f59e0b' },
      { source: 'Social Media', visitors: Math.round(baseCompleted * 1.2), conversions: Math.round(baseCompleted * 0.06), revenue: Math.round(revenue * 0.06), color: '#ec4899' },
    ]

    // Geographic distribution derived from users & revenue share
    const totalWeight = COUNTRIES.reduce((s, c) => s + c.weight, 0)
    const geographicDistribution = COUNTRIES.map((c) => {
      const countryUsers = db.users.filter((u) => u.country === c.name).length
      const share = Number(((c.weight / totalWeight) * 100).toFixed(1))
      return {
        country: c.name,
        code: c.code,
        users: countryUsers,
        revenue: Math.round((revenue * c.weight) / totalWeight),
        share,
      }
    })

    // Product performance
    const productPerformance = db.products
      .filter((p) => (category === 'all' ? true : p.category === category))
      .filter((p) => (productId === 'all' ? true : p.id === productId))
      .map((p) => {
        const matchingItems = curCompleted.flatMap((t) =>
          t.items.filter((i) => i.productId === p.id),
        )
        const sales = matchingItems.reduce((s, i) => s + i.quantity, 0)
        const prodRev = matchingItems.reduce((s, i) => s + i.total, 0)
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          sales,
          revenue: prodRev,
          conversion: Number((4.5 + (p.growthPercent > 0 ? p.growthPercent * 0.15 : 1.2)).toFixed(1)),
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)

    const response: AnalyticsResponse = {
      summary: {
        revenue,
        previousRevenue,
        newUsers,
        previousNewUsers,
        conversionRate,
        previousConversionRate,
        transactionsCount: curAll.length,
      },
      revenueOverTime,
      userGrowth,
      conversionFunnel,
      trafficSources,
      geographicDistribution,
      productPerformance,
    }

    return HttpResponse.json(response)
  }),

  // 4. Products list (for filters)
  http.get('/api/products', async () => {
    await delay(80)
    return HttpResponse.json(db.products)
  }),

  // 5. Users List (server-side search, filter, sort, pagination)
  http.get('/api/users', async ({ request }) => {
    await delay(API_DELAY)
    const url = new URL(request.url)
    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json({ message: 'Failed to load users' }, { status: 500 })
    }

    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1))
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 10))
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase()
    const role = url.searchParams.get('role') ?? 'all'
    const status = url.searchParams.get('status') ?? 'all'
    const sortBy = (url.searchParams.get('sortBy') ?? 'registeredAt') as keyof User
    const sortOrder = url.searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc'

    let filtered = db.users.filter((u) => {
      if (role !== 'all' && u.role !== role) return false
      if (status !== 'all' && u.status !== status) return false
      if (
        search &&
        !u.fullName.toLowerCase().includes(search) &&
        !u.email.toLowerCase().includes(search) &&
        !u.company.toLowerCase().includes(search)
      ) {
        return false
      }
      return true
    })

    filtered = [...filtered].sort((a, b) => {
      const aVal = a[sortBy]
      const bVal = b[sortBy]
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
      }
      const cmp = String(aVal).localeCompare(String(bVal))
      return sortOrder === 'asc' ? cmp : -cmp
    })

    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const start = (page - 1) * pageSize
    const data = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      data,
      total,
      page,
      pageSize,
      totalPages,
    })
  }),

  // 6. User Details
  http.get('/api/users/:id', async ({ params }) => {
    await delay(API_DELAY)
    const user = db.users.find((u) => u.id === params.id)
    if (!user) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    }
    const recentTransactions = db.transactions.filter((t) => t.userId === user.id)
    return HttpResponse.json({ user, recentTransactions })
  }),

  // 7. Create User
  http.post('/api/users', async ({ request }) => {
    await delay(API_DELAY)
    const body = (await request.json()) as CreateUserPayload
    if (!body.fullName || !body.email) {
      return HttpResponse.json({ message: 'Full name and email are required' }, { status: 400 })
    }

    const now = new Date().toISOString()
    const newUser: User = {
      id: `USR-${String(db.users.length + 1).padStart(4, '0')}`,
      fullName: body.fullName,
      email: body.email.toLowerCase(),
      avatar: '',
      role: body.role ?? 'viewer',
      status: body.status ?? 'active',
      company: body.company || 'Independent',
      country: 'United States',
      registeredAt: now,
      lastActiveAt: now,
      totalTransactions: 0,
      totalSpent: 0,
    }

    db.users = [newUser, ...db.users]
    db.activities = [
      {
        id: `ACT-${Date.now()}`,
        type: 'new_user',
        title: `New user joined: ${newUser.fullName}`,
        description: `${newUser.company} (${newUser.role})`,
        timestamp: now,
        actorName: newUser.fullName,
        actorAvatar: '',
        entityId: newUser.id,
      },
      ...db.activities,
    ]

    return HttpResponse.json(newUser, { status: 201 })
  }),

  // 8. Update User
  http.patch('/api/users/:id', async ({ params, request }) => {
    await delay(API_DELAY)
    const idx = db.users.findIndex((u) => u.id === params.id)
    if (idx === -1) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    }
    const body = (await request.json()) as UpdateUserPayload
    const updated: User = {
      ...db.users[idx]!,
      ...body,
      lastActiveAt: new Date().toISOString(),
    }
    db.users[idx] = updated
    return HttpResponse.json(updated)
  }),

  // 9. Delete User
  http.delete('/api/users/:id', async ({ params }) => {
    await delay(API_DELAY)
    const exists = db.users.some((u) => u.id === params.id)
    if (!exists) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 })
    }
    db.users = db.users.filter((u) => u.id !== params.id)
    return HttpResponse.json({ deleted: true, id: params.id })
  }),

  // 10. Bulk Delete Users
  http.post('/api/users/bulk-delete', async ({ request }) => {
    await delay(API_DELAY)
    const body = (await request.json()) as { ids: string[] }
    const idsSet = new Set(body.ids ?? [])
    db.users = db.users.filter((u) => !idsSet.has(u.id))
    return HttpResponse.json({ deletedCount: idsSet.size })
  }),

  // 11. Transactions List
  http.get('/api/transactions', async ({ request }) => {
    await delay(API_DELAY)
    const url = new URL(request.url)
    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json({ message: 'Failed to load transactions' }, { status: 500 })
    }

    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1))
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 10))
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase()
    const status = url.searchParams.get('status') ?? 'all'
    const fromParam = url.searchParams.get('from')
    const toParam = url.searchParams.get('to')
    const minAmountParam = url.searchParams.get('minAmount')
    const maxAmountParam = url.searchParams.get('maxAmount')
    const sortBy = (url.searchParams.get('sortBy') ?? 'date') as keyof Transaction
    const sortOrder = url.searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc'

    const fromDate = fromParam ? new Date(`${fromParam}T00:00:00.000Z`) : null
    const toDate = toParam ? new Date(`${toParam}T23:59:59.999Z`) : null
    const minAmount = minAmountParam ? Number(minAmountParam) : null
    const maxAmount = maxAmountParam ? Number(maxAmountParam) : null

    let filtered = db.transactions.filter((tx) => {
      if (status !== 'all' && tx.status !== status) return false
      if (fromDate && new Date(tx.date) < fromDate) return false
      if (toDate && new Date(tx.date) > toDate) return false
      if (minAmount !== null && !Number.isNaN(minAmount) && tx.amount < minAmount) return false
      if (maxAmount !== null && !Number.isNaN(maxAmount) && tx.amount > maxAmount) return false
      if (
        search &&
        !tx.id.toLowerCase().includes(search) &&
        !tx.customerName.toLowerCase().includes(search) &&
        !tx.customerEmail.toLowerCase().includes(search) &&
        !tx.productName.toLowerCase().includes(search)
      ) {
        return false
      }
      return true
    })

    filtered = [...filtered].sort((a, b) => {
      const aVal = a[sortBy]
      const bVal = b[sortBy]
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
      }
      const cmp = String(aVal).localeCompare(String(bVal))
      return sortOrder === 'asc' ? cmp : -cmp
    })

    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const start = (page - 1) * pageSize
    const data = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      data,
      total,
      page,
      pageSize,
      totalPages,
    })
  }),

  // 12. Transaction Details
  http.get('/api/transactions/:id', async ({ params }) => {
    await delay(API_DELAY)
    const tx = db.transactions.find((t) => t.id === params.id)
    if (!tx) {
      return HttpResponse.json({ message: 'Transaction not found' }, { status: 404 })
    }
    return HttpResponse.json(tx)
  }),

  // 13. Update Transaction Status
  http.patch('/api/transactions/:id', async ({ params, request }) => {
    await delay(API_DELAY)
    const idx = db.transactions.findIndex((t) => t.id === params.id)
    if (idx === -1) {
      return HttpResponse.json({ message: 'Transaction not found' }, { status: 404 })
    }

    const body = (await request.json()) as UpdateTransactionPayload
    const existing = db.transactions[idx]!
    const now = new Date().toISOString()

    const updated: Transaction = {
      ...existing,
      status: body.status as TransactionStatus,
      statusHistory: [
        ...existing.statusHistory,
        {
          status: body.status,
          timestamp: now,
          note: body.note ?? `Status updated to ${body.status}`,
        },
      ],
    }

    db.transactions[idx] = updated
    db.activities = [
      {
        id: `ACT-${Date.now()}`,
        type: body.status === 'refunded' ? 'transaction_refunded' : 'status_changed',
        title: `Order ${updated.id} marked as ${body.status}`,
        description: `${updated.customerName} — ${updated.productName}`,
        timestamp: now,
        actorName: updated.customerName,
        actorAvatar: updated.customerAvatar,
        entityId: updated.id,
      },
      ...db.activities,
    ]

    return HttpResponse.json(updated)
  }),

  // 14. Activity Feed
  http.get('/api/activity', async () => {
    await delay(API_DELAY)
    return HttpResponse.json(db.activities.slice(0, 20))
  }),
]
