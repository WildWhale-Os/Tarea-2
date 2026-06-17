import React from 'react'

interface ErrorMessageProps {
  message: string
  onRetry?: () => void
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => (
  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
    <div className="flex items-start gap-2">
      <div className="flex-1">
        <p className="text-sm font-medium text-red-800">Ocurrió un error</p>
        <p className="mt-1 text-sm text-red-600">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="shrink-0 text-sm text-red-700 underline hover:text-red-900"
        >
          Reintentar
        </button>
      )}
    </div>
  </div>
)
