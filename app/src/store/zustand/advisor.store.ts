import { create } from 'zustand'
import { IEntity, IEntityUpsertPayload } from '@/store/interfaces/entity.interface'
import { advisorService } from '@/store/services/advisor.service'
import { formatRut } from '@/utils/rutValidator'

interface AdvisorState {
  advisorList: IEntity[]
  selectedAdvisor: IEntity | null
  onLoading: boolean
  onError: boolean
  error: string

  advisorGetAll: () => Promise<void>
  advisorGetByRut: (rut: string) => Promise<IEntity | null>
  advisorUpsert: (payload: IEntityUpsertPayload) => Promise<void>
  advisorRemove: (rut: string) => Promise<void>
  advisorSelect: (advisor: IEntity | null) => void
  advisorClearError: () => void
}

export const useAdvisorStore = create<AdvisorState>((set) => ({
  advisorList: [],
  selectedAdvisor: null,
  onLoading: false,
  onError: false,
  error: '',

  advisorGetAll: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await advisorService.getAll()
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ advisorList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener asesores'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  advisorGetByRut: async (rut: string) => {
    try {
      const { data: response } = await advisorService.getByRut(formatRut(rut))
      if (!response.success || !response.data) return null
      return response.data
    } catch {
      return null
    }
  },

  advisorUpsert: async (payload: IEntityUpsertPayload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await advisorService.upsert({
        ...payload,
        rut: formatRut(payload.rut),
      })
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set((state) => ({
        advisorList: state.advisorList.some((a) => a.rut === response.data!.rut)
          ? state.advisorList.map((a) => (a.rut === response.data!.rut ? response.data! : a))
          : [...state.advisorList, response.data!],
        onLoading: false,
        selectedAdvisor: null,
      }))
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al guardar asesor'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  advisorRemove: async (rut: string) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await advisorService.remove(rut)
      if (!response.success) throw new Error(response.error ?? 'Error desconocido')
      set({ advisorList: response.data ?? [], onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al eliminar asesor'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  advisorSelect: (advisor: IEntity | null) => set({ selectedAdvisor: advisor }),
  advisorClearError: () => set({ onError: false, error: '' }),
}))
