import { Button, Card } from '@/shared/ui'
import { ArrowLeft, Compass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

export function NotFoundPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="flex items-center justify-center min-h-[65vh]">
      <Card className="max-w-md w-full text-center p-8">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)] flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>
        <p className="text-sm font-semibold text-[var(--color-primary)] mb-1">404</p>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
          {t('errors.pageNotFound')}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          {t('errors.pageNotFoundDesc')}
        </p>
        <Button leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={() => navigate('/overview')}>
          {t('errors.backToOverview')}
        </Button>
      </Card>
    </div>
  )
}

export default NotFoundPage
