'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { entitySchema, type EntityFormData } from '@/store/interfaces/entity.schema'
import { IEntity } from '@/store/interfaces/entity.interface'
import { InputText } from '@/components/ui/InputText'
import { Button } from '@/components/ui/Button'
import { ErrorMessage } from '@/components/ui/ErrorMessage'

interface EntityFormProps {
  entityName: string
  initialData?: IEntity | null
  onGetByRut: (rut: string) => Promise<IEntity | null>
  onUpsert: (payload: { rut: string; name: string; isCompany: boolean }) => Promise<void>
  onLoading: boolean
  onError: boolean
  error: string
  onClearError: () => void
  onSuccess?: () => void
}

const EMPTY_FORM: EntityFormData = {
  rut: '',
  name: '',
  isCompany: false,
}

export const EntityForm: React.FC<EntityFormProps> = ({
  entityName,
  initialData,
  onGetByRut,
  onUpsert,
  onLoading,
  onError,
  error,
  onClearError,
  onSuccess,
}) => {
  const [form, setForm] = useState<EntityFormData>(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (initialData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        rut: initialData.rut,
        name: initialData.name,
        isCompany: initialData.isCompany,
      })
      setFieldErrors({})
      setSuccess(false)
      onClearError()
    } else {
      setForm(EMPTY_FORM)
    }
  }, [initialData, onClearError])

  const updateField = useCallback((field: keyof EntityFormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field as string]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field as string]
        return next
      })
    }
  }, [fieldErrors])

  const handleRutBlur = useCallback(async () => {
    if (!form.rut || initialData) return

    const cleanRut = form.rut.replace(/\./g, '').replace(/-/g, '')
    if (cleanRut.length < 2) return

    const found = await onGetByRut(form.rut)
    if (found) {
      setForm((prev) => ({
        ...prev,
        name: found.name,
        isCompany: found.isCompany,
      }))
    }
  }, [form.rut, initialData, onGetByRut])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(false)

    const result = entitySchema.safeParse(form)
    if (!result.success) {
      const fieldErrorsMap: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        if (field && !fieldErrorsMap[field]) {
          fieldErrorsMap[field] = issue.message
        }
      }
      setFieldErrors(fieldErrorsMap)
      return
    }

    await onUpsert(result.data)

    setSuccess(true)
    setForm(EMPTY_FORM)
    setFieldErrors({})
    onSuccess?.()
  }

  const isEditing = !!initialData

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="mb-2 text-2xl font-bold text-gray-900">
        {isEditing ? `Editar ${entityName}` : `Nuevo ${entityName}`}
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        {isEditing
          ? `Modifica los datos del ${entityName.toLowerCase()} y guarda los cambios.`
          : `Completa el formulario para registrar un nuevo ${entityName.toLowerCase()}.`}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputText
          label="RUT"
          name="rut"
          value={form.rut}
          onChange={(v) => updateField('rut', v)}
          onBlur={handleRutBlur}
          placeholder="12.345.678-5"
          error={fieldErrors.rut}
          required
          disabled={onLoading}
        />

        <InputText
          label="Nombre"
          name="name"
          value={form.name}
          onChange={(v) => updateField('name', v)}
          placeholder="Juan Pérez"
          error={fieldErrors.name}
          required
          disabled={onLoading}
        />

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="isCompany"
            checked={form.isCompany}
            onChange={(e) => updateField('isCompany', e.target.checked)}
            disabled={onLoading}
            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="isCompany" className="text-sm font-medium text-gray-700">
            Es empresa
          </label>
        </div>

        {onError && <ErrorMessage message={error} />}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3">
            <p className="text-sm font-medium text-green-800">{entityName} guardado correctamente</p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          {isEditing && (
            <Button
              label="Cancelar"
              onClick={() => onSuccess?.()}
              variant="ghost"
              disabled={onLoading}
            />
          )}
          <Button
            label={onLoading ? 'Guardando...' : isEditing ? `Actualizar ${entityName}` : `Guardar ${entityName}`}
            type="submit"
            disabled={onLoading}
            variant="primary"
            size="lg"
          />
        </div>
      </form>
    </div>
  )
}
