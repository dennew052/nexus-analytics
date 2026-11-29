import type { ActivityEvent } from '@/shared/api/types'
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat'
import { cn } from '@/shared/lib/cn'
import { Card, CardHeader, EmptyState, Skeleton } from '@/shared/ui'
import { CheckCircle2, RefreshCw, RotateCcw, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const activityIcons: Record<
  ActivityEvent['type'],
  { icon: typeof UserPlus; bg: string; color: string }
> = {
  new_user: {
    icon: UserPlus,
    bg: 'bg-[var(--color-primary-subtle)]',
    color: 'text-[var(--color-primary)]',
  },
  transaction_completed: {
    icon: CheckCircle2,
    bg: 'bg-[var(--color-success-subtle)]',
    color: 'text-[var(--color-success)]',
  },
  transaction_refunded: {
    icon: RotateCcw,
    bg: 'bg-[var(--color-warning-subtle)]',
    color: 'text-[var(--color-warning)]',
  },
  status_changed: {
    icon: RefreshCw,
    bg: 'bg-[var(--color-info-subtle)]',
    color: 'text-[var(--color-info)]',
  },
}

interface ActivityFeedWidgetProps {
  activities?: ActivityEvent[]
  isLoading: boolean
}

export function ActivityFeedWidget({ activities, isLoading }: ActivityFeedWidgetProps) {
  const { t } = useTranslation()
  const { formatRelativeTime } = useLocaleFormat()

  return (
    <Card className="flex flex-col h-full">
      <CardHeader
        title={t('overview.activityFeed', 'Activity Feed')}
        description={t('overview.activityFeedDesc', 'Recent workspace events')}
      />

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton height={44} count={5} />
        </div>
      ) : !activities || activities.length === 0 ? (
        <EmptyState title={t('common.noData')} />
      ) : (
        <div className="space-y-4">
          {activities.map((item) => {
            const cfg = activityIcons[item.type]
            const Icon = cfg.icon
            return (
              <div key={item.id} className="flex items-start gap-3">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                    cfg.bg,
                    cfg.color,
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                    {item.description}
                  </p>
                  <span className="text-[11px] text-[var(--text-disabled)] mt-1 block">
                    {formatRelativeTime(item.timestamp)}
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
