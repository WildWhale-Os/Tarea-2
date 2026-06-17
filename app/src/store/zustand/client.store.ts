import { create } from 'zustand'
import { IEntity, IEntityUpsertPayload } from '@/store/interfaces/entity.interface'
import { clientService } from '@/store/services/client.service'
import { formatRut } from '@/utils/rutValidator'

interface ClientState {
  clientList: IEntity[]
  selectedClient: IEntity | null
  onLoading: boolean
  onError: boolean
  error: string

  clientGetAll: () => Promise<void>
  clientGetByRut: (rut: string) => Promise<IEntity | null>
  clientUpsert: (payload: IEntityUpsertPayload) => Promise<void>
  clientRemove: (rut: string) => Promise<void>
  clientSelect: (client: IEntity | null) => void
  clientClearError: () => void
}

export const useClientStore = create<ClientState>((set) => ({
  clientList: [],
  selectedClient: null,
  onLoading: false,
  onError: false,
  error: '',

  clientGetAll: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await clientService.getAll()
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ clientList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener clientes'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  clientGetByRut: async (rut: string) => {
    try {
      const { data: response } = await clientService.getByRut(formatRut(rut))
      if (!response.success || !response.data) return null
      return response.data
    } catch {
      return null
    }
  },

  clientUpsert: async (payload: IEntityUpsertPayload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await clientService.upsert({
        ...payload,
        rut: formatRut(payload.rut),
      })
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set((state) => ({
        clientList: state.clientList.some((c) => c.rut === response.data!.rut)
          ? state.clientList.map((c) => (c.rut === response.data!.rut ? response.data! : c))
          : [...state.clientList, response.data!],
        onLoading: false,
        selectedClient: null,
      }))
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al guardar cliente'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  clientRemove: async (rut: string) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await clientService.remove(rut)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ clientList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al eliminar cliente'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  clientSelect: (client: IEntity | null) => set({ selectedClient: client }),
  clientClearError: () => set({ onError: false, error: '' }),
}))
