import { create } from 'zustand'
import { IEntity, IEntityUpsertPayload } from '@/store/interfaces/entity.interface'
import { supplierService } from '@/store/services/supplier.service'
import { formatRut } from '@/utils/rutValidator'

interface SupplierState {
  supplierList: IEntity[]
  selectedSupplier: IEntity | null
  onLoading: boolean
  onError: boolean
  error: string

  supplierGetAll: () => Promise<void>
  supplierGetByRut: (rut: string) => Promise<IEntity | null>
  supplierUpsert: (payload: IEntityUpsertPayload) => Promise<void>
  supplierRemove: (rut: string) => Promise<void>
  supplierSelect: (supplier: IEntity | null) => void
  supplierClearError: () => void
}

export const useSupplierStore = create<SupplierState>((set) => ({
  supplierList: [],
  selectedSupplier: null,
  onLoading: false,
  onError: false,
  error: '',

  supplierGetAll: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await supplierService.getAll()
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ supplierList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener proveedores'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  supplierGetByRut: async (rut: string) => {
    try {
      const { data: response } = await supplierService.getByRut(formatRut(rut))
      if (!response.success || !response.data) return null
      return response.data
    } catch {
      return null
    }
  },

  supplierUpsert: async (payload: IEntityUpsertPayload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await supplierService.upsert({
        ...payload,
        rut: formatRut(payload.rut),
      })
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set((state) => ({
        supplierList: state.supplierList.some((s) => s.rut === response.data!.rut)
          ? state.supplierList.map((s) => (s.rut === response.data!.rut ? response.data! : s))
          : [...state.supplierList, response.data!],
        onLoading: false,
        selectedSupplier: null,
      }))
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al guardar proveedor'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  supplierRemove: async (rut: string) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await supplierService.remove(rut)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ supplierList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al eliminar proveedor'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  supplierSelect: (supplier: IEntity | null) => set({ selectedSupplier: supplier }),
  supplierClearError: () => set({ onError: false, error: '' }),
}))
