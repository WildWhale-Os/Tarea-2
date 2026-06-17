'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { IEntity } from '@/store/interfaces/entity.interface'
import { useAdvisor } from '@/store/hooks/useAdvisor.hook'
import { useClient } from '@/store/hooks/useClient.hook'
import { useSupplier } from '@/store/hooks/useSupplier.hook'
import { EntityForm } from './EntityForm'
import { EntityList } from './EntityList'

type Tab = 'advisors' | 'clients' | 'suppliers'

const tabs: { key: Tab; label: string }[] = [
  { key: 'advisors',  label: 'Asesores'   },
  { key: 'clients',   label: 'Clientes'   },
  { key: 'suppliers', label: 'Proveedores' },
]

export const EntityTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('advisors')

  const advisor = useAdvisor()
  const client = useClient()
  const supplier = useSupplier()

  const current = activeTab === 'advisors' ? advisor : activeTab === 'clients' ? client : supplier

  const {
    advisorGetAll, advisorGetByRut, advisorUpsert, advisorRemove,
    advisorSelect, advisorClearError, advisorList, selectedAdvisor,
  } = advisor

  const {
    clientGetAll, clientGetByRut, clientUpsert, clientRemove,
    clientSelect, clientClearError, clientList, selectedClient,
  } = client

  const {
    supplierGetAll, supplierGetByRut, supplierUpsert, supplierRemove,
    supplierSelect, supplierClearError, supplierList, selectedSupplier,
  } = supplier

  useEffect(() => {
    if (activeTab === 'advisors')  advisorGetAll()
    if (activeTab === 'clients')   clientGetAll()
    if (activeTab === 'suppliers') supplierGetAll()
  }, [activeTab, advisorGetAll, clientGetAll, supplierGetAll])

  const entityName = activeTab === 'advisors' ? 'Asesor' : activeTab === 'clients' ? 'Cliente' : 'Proveedor'

  const handleEdit = (entity: IEntity) => {
    if (activeTab === 'advisors')  advisorSelect(entity)
    if (activeTab === 'clients')   clientSelect(entity)
    if (activeTab === 'suppliers') supplierSelect(entity)
  }

  const handleSuccess = () => {
    if (activeTab === 'advisors')  advisorSelect(null)
    if (activeTab === 'clients')   clientSelect(null)
    if (activeTab === 'suppliers') supplierSelect(null)
  }

  const handleRemove = async (rut: string) => {
    if (activeTab === 'advisors')  await advisorRemove(rut)
    if (activeTab === 'clients')   await clientRemove(rut)
    if (activeTab === 'suppliers') await supplierRemove(rut)
  }

  const handleRetry = () => {
    if (activeTab === 'advisors')  advisorGetAll()
    if (activeTab === 'clients')   clientGetAll()
    if (activeTab === 'suppliers') supplierGetAll()
  }

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab)
  }

  const handleGetByRut = useCallback(async (rut: string): Promise<IEntity | null> => {
    const results = await Promise.all([
      advisorGetByRut(rut),
      clientGetByRut(rut),
      supplierGetByRut(rut),
    ])
    return results.find((r) => r !== null) ?? null
  }, [advisorGetByRut, clientGetByRut, supplierGetByRut])

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EntityForm
          key={activeTab}
          entityName={entityName}
          initialData={
            activeTab === 'advisors' ? selectedAdvisor
            : activeTab === 'clients' ? selectedClient
            : selectedSupplier
          }
          onGetByRut={handleGetByRut}
          onUpsert={
            activeTab === 'advisors' ? advisorUpsert
            : activeTab === 'clients' ? clientUpsert
            : supplierUpsert
          }
          onLoading={current.onLoading}
          onError={current.onError}
          error={current.error}
          onClearError={
            activeTab === 'advisors' ? advisorClearError
            : activeTab === 'clients' ? clientClearError
            : supplierClearError
          }
          onSuccess={handleSuccess}
        />

        <EntityList
          entityName={entityName}
          entityList={
            activeTab === 'advisors' ? advisorList
            : activeTab === 'clients' ? clientList
            : supplierList
          }
          selectedEntity={
            activeTab === 'advisors' ? selectedAdvisor
            : activeTab === 'clients' ? selectedClient
            : selectedSupplier
          }
          onEdit={handleEdit}
          onRemove={handleRemove}
          onRetry={handleRetry}
          onLoading={current.onLoading}
          onError={current.onError}
          error={current.error}
        />
      </div>
    </div>
  )
}
