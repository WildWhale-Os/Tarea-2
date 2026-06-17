'use client'

import React from 'react'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { useRouter } from 'next/navigation'

export const Header: React.FC = () => {
  const { user, authLogout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await authLogout()
    router.push('/login')
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div />
      <div className="flex items-center gap-4">
        {user && (
          <>
            <span className="text-sm text-gray-600">{user.email}</span>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {user.role}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              Cerrar sesión
            </button>
          </>
        )}
      </div>
    </header>
  )
}
