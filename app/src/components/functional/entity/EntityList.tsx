'use client'

import React, { useState } from 'react'
import { IEntity } from '@/store/interfaces/entity.interface'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { Modal } from '@/components/ui/Modal'

interface EntityListProps {
  entityName: string
  entityList: IEntity[]
  selectedEntity: IEntity | null
  onEdit: (entity: IEntity) => void
  onRemove: (rut: string) => Promise<void>
  onRetry: () => void
  onLoading: boolean
  onError: boolean
  error: string
}

export const EntityList: React.FC<EntityListProps> = ({
  entityName,
  entityList,
  selectedEntity,
  onEdit,
  onRemove,
  onRetry,
  onLoading,
  onError,
  error,
}) => {
  const [deleteTarget, setDeleteTarget] = useState<IEntity | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    await onRemove(deleteTarget.rut)
    setDeleteTarget(null)
    setDeleting(false)
  }

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">{entityName}s</h2>
        <p className="text-sm text-gray-500">{entityList.length} registro(s)</p>
      </div>

      <div className="p-6">
        {onLoading && <Spinner />}

        {onError && <ErrorMessage message={error} onRetry={onRetry} />}

        {!onLoading && !onError && entityList.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400">
            No hay {entityName.toLowerCase()}s registrados
          </p>
        )}

        {!onLoading && !onError && entityList.length > 0 && (
          <ul className="space-y-3">
            {entityList.map((entity) => {
              const isSelected = selectedEntity?.rut === entity.rut
              return (
                <li
                  key={entity.rut}
                  className={`flex items-center justify-between rounded-lg border p-4 transition-colors ${
                    isSelected
                      ? 'border-indigo-300 bg-indigo-50'
                      : 'border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {entity.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      RUT: {entity.rut}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {entity.isCompany ? 'Empresa' : 'Persona'}
                    </p>
                  </div>
                  <div className="ml-4 flex shrink-0 gap-2">
                    <Button
                      label="Editar"
                      onClick={() => onEdit(entity)}
                      variant="secondary"
                      size="sm"
                    />
                    <Button
                      label="Eliminar"
                      onClick={() => setDeleteTarget(entity)}
                      variant="danger"
                      size="sm"
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirmar eliminación"
        size="sm"
      >
        <p className="text-sm text-gray-600">
          ¿Estás seguro de que deseas eliminar el {entityName.toLowerCase()}{' '}
          <span className="font-medium text-gray-900">
            {deleteTarget?.name}
          </span>?
        </p>
        <p className="mt-1 text-xs text-gray-500">Esta acción no se puede deshacer.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            label="Cancelar"
            onClick={() => setDeleteTarget(null)}
            variant="ghost"
            disabled={deleting}
          />
          <Button
            label={deleting ? 'Eliminando...' : 'Eliminar'}
            onClick={handleConfirmDelete}
            variant="danger"
            disabled={deleting}
          />
        </div>
      </Modal>
    </div>
  )
}
