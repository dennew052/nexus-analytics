import { KpiCard } from '@/features/dashboard/ui/KpiCard'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

describe('KpiCard', () => {
  it('renders title, value, and positive change percentage', () => {
    render(
      <KpiCard
        title="Total Revenue"
        value="$124,500"
        previousLabel="vs previous period"
        previousValue="$100,000"
        changePercent={24.5}
        sparkline={[10, 20, 30, 40, 50]}
      />,
    )

    expect(screen.getByText('Total Revenue')).toBeInTheDocument()
    expect(screen.getByText('$124,500')).toBeInTheDocument()
    expect(screen.getByText('24.5%')).toBeInTheDocument()
    expect(screen.getByText(/vs previous period/)).toBeInTheDocument()
    expect(screen.getByText(/\$100,000/)).toBeInTheDocument()
  })

  it('renders negative change percentage with danger indicator', () => {
    render(
      <KpiCard
        title="Conversion Rate"
        value="3.2%"
        changePercent={-4.8}
        sparkline={[5, 4, 3]}
      />,
    )

    const badge = screen.getByText('4.8%').closest('span')
    expect(badge).toBeInTheDocument()
    expect(badge?.className).toContain('color-danger')
  })
})
