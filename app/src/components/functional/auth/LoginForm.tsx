'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { InputText } from '@/components/ui/InputText'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/ErrorMessage'

export const LoginForm: React.FC = () => {
  const router = useRouter()
  const { authLogin, user, onLoading, onError, error } = useAuth()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    if (user) router.push('/dashboard')
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await authLogin({ email, password })
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">Iniciar sesión</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputText
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="correo@ejemplo.com"
          required
          disabled={onLoading}
        />
        <InputText
          label="Contraseña"
          name="password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          required
          disabled={onLoading}
        />

        {onError && <ErrorMessage message={error} />}

        <Button
          label={onLoading ? 'Ingresando...' : 'Ingresar'}
          type="submit"
          disabled={onLoading || !email || !password}
          variant="primary"
          size="lg"
        />
      </form>
    </div>
  )
}
