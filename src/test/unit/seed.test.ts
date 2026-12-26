import { createMockDatabase } from '@/mocks/data/seed'
import { describe, expect, it } from 'vitest'

describe('seed data', () => {
  it('generates 120 users, 320 transactions, and 24 products', () => {
    const db = createMockDatabase()
    expect(db.users).toHaveLength(120)
    expect(db.transactions).toHaveLength(320)
    expect(db.products).toHaveLength(24)
    expect(db.activities.length).toBeGreaterThan(0)
  })

  it('is deterministic across multiple invocations for the same reference date', () => {
    const refDate = new Date('2026-11-29T12:00:00.000Z')
    const db1 = createMockDatabase(refDate)
    const db2 = createMockDatabase(refDate)

    expect(db1.users[0]).toEqual(db2.users[0])
    expect(db1.users[119]).toEqual(db2.users[119])
    expect(db1.transactions[0]).toEqual(db2.transactions[0])
    expect(db1.products[0]).toEqual(db2.products[0])
  })

  it('generates recent transactions relative to today by default', () => {
    const db = createMockDatabase()
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    const recentTx = db.transactions.filter((tx) => new Date(tx.date).getTime() >= sevenDaysAgo)
    expect(recentTx.length).toBeGreaterThan(0)
  })
})
