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

  it('is deterministic across multiple invocations', () => {
    const db1 = createMockDatabase()
    const db2 = createMockDatabase()

    expect(db1.users[0]).toEqual(db2.users[0])
    expect(db1.users[119]).toEqual(db2.users[119])
    expect(db1.transactions[0]).toEqual(db2.transactions[0])
    expect(db1.products[0]).toEqual(db2.products[0])
  })
})
