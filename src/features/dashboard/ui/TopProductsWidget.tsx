import type { Product } from '@/entities/product/types'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { cn } from '@/shared/lib/cn'
import { Badge, Card, CardHeader, EmptyState, Skeleton } from '@/shared/ui'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface TopProductsWidgetProps {
  products?: Product[]
  isLoading: boolean
}

export function TopProductsWidget({ products, isLoading }: TopProductsWidgetProps) {
  const { t } = useTranslation()
  const { formatCurrency, formatNumber } = useLocaleFormat()

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        title={t('overview.topProducts', 'Top Products')}
        description={t('overview.topProductsDesc', 'Best performing plans and add-ons')}
      />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton height={48} count={5} />
        </div>
      ) : !products || products.length === 0 ? (
        <EmptyState title={t('common.noData')} />
      ) : (
        <div className="divide-y divide-[var(--border-muted)]">
          {products.map((product) => {
            const positive = product.growthPercent >= 0
            return (
              <div
                key={product.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {product.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge size="sm" variant="muted">
                      {product.category}
                    </Badge>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatNumber(product.salesCount)} {t('overview.sales', 'sales')}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {formatCurrency(product.revenue)}
                  </p>
                  <span
                    className={cn(
                      'inline-flex items-center gap-0.5 text-xs font-medium mt-0.5',
                      positive ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]',
                    )}
                  >
                    {positive ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {positive ? '+' : ''}
                    {product.growthPercent}%
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
