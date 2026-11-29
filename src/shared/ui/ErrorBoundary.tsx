import { Card, ErrorState } from '@/shared/ui'
import React from 'react'

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  variant?: 'page' | 'widget'
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      if (this.props.variant === 'widget') {
        return (
          <Card className="h-full flex items-center justify-center">
            <ErrorState
              title="Widget failed to render"
              description={this.state.error?.message || 'Unexpected error in this widget.'}
              onRetry={this.handleReset}
            />
          </Card>
        )
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] p-6">
          <Card className="max-w-md w-full">
            <ErrorState
              title="Application Error"
              description={this.state.error?.message || 'An unexpected error occurred.'}
              onRetry={this.handleReset}
            />
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
