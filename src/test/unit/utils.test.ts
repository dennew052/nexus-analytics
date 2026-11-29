import {
  calcPercentChange,
  downloadCSV,
  formatCurrency,
  formatDate,
  formatRelativeTime,
  generateCSV,
} from '@/shared/lib/utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('utils', () => {
  describe('formatCurrency', () => {
    it('formats USD currency without trailing zeros when integer', () => {
      expect(formatCurrency(1250, 'USD', 'en-US')).toBe('$1,250')
    })

    it('formats decimal currency values', () => {
      expect(formatCurrency(99.5, 'USD', 'en-US')).toBe('$99.5')
    })
  })

  describe('formatDate', () => {
    it('formats ISO date strings in medium format', () => {
      const formatted = formatDate('2026-05-15T12:00:00.000Z', 'medium', 'en-US')
      expect(formatted).toContain('2026')
      expect(formatted).toContain('May')
    })

    it('formats ISO date strings in short format', () => {
      const formatted = formatDate('2026-05-15T12:00:00.000Z', 'short', 'en-US')
      expect(formatted).toContain('May')
      expect(formatted).not.toContain('2026')
    })
  })

  describe('formatRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-11-29T12:00:00.000Z'))
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('formats recent minutes', () => {
      const fiveMinsAgo = new Date('2026-11-29T11:55:00.000Z')
      expect(formatRelativeTime(fiveMinsAgo, 'en-US')).toBe('5 minutes ago')
    })

    it('formats recent days', () => {
      const twoDaysAgo = new Date('2026-11-27T12:00:00.000Z')
      expect(formatRelativeTime(twoDaysAgo, 'en-US')).toBe('2 days ago')
    })
  })

  describe('calcPercentChange', () => {
    it('calculates positive percentage change', () => {
      expect(calcPercentChange(150, 100)).toBe(50)
    })

    it('calculates negative percentage change', () => {
      expect(calcPercentChange(75, 100)).toBe(-25)
    })

    it('returns 0 when previous value is 0', () => {
      expect(calcPercentChange(100, 0)).toBe(0)
    })
  })

  describe('generateCSV', () => {
    it('generates CSV with custom headers and escaped commas/quotes', () => {
      const csv = generateCSV(
        [
          { id: '1', name: 'Acme, Inc.', note: 'Say "Hi"' },
          { id: '2', name: 'Beta', note: null },
        ],
        { id: 'ID', name: 'Company', note: 'Notes' },
      )

      const lines = csv.split('\n')
      expect(lines).toHaveLength(3)
      expect(lines[0]).toBe('ID,Company,Notes')
      expect(lines[1]).toBe('1,"Acme, Inc.","Say ""Hi"""')
      expect(lines[2]).toBe('2,Beta,')
    })

    it('returns empty string for empty array', () => {
      expect(generateCSV([])).toBe('')
    })
  })

  describe('downloadCSV', () => {
    it('creates an object URL, triggers anchor download, and revokes URL', () => {
      const createObjectURL = vi.fn().mockReturnValue('blob:mock-url')
      const revokeObjectURL = vi.fn()
      Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, writable: true })
      Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURL, writable: true })

      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

      downloadCSV('id,name\n1,Alice', 'report.csv')

      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clickSpy).toHaveBeenCalledTimes(1)
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url')

      clickSpy.mockRestore()
    })
  })
})
