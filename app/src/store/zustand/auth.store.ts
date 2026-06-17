import { create } from 'zustand'
import { jwtDecode } from 'jwt-decode'
import { authService } from '@/store/services/auth.service'
import { IAuthUser, ILoginPayload, ITokenPayload } from '@/store/interfaces/auth.interface'

interface AuthState {
  accessToken: string | null
  user: IAuthUser | null
  onLoading: boolean
  onError: boolean
  error: string

  authLogin: (payload: ILoginPayload) => Promise<void>
  authLogout: () => Promise<void>
  authMe: () => Promise<void>
  setAccessToken: (token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  onLoading: false,
  onError: false,
  error: '',

  authLogin: async (payload: ILoginPayload) => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await authService.login(payload)
      if (!response.success || !response.data) throw new Error(response.error ?? 'Error de autenticación')

      const token = response.data.accessToken
      const decoded = jwtDecode<ITokenPayload>(token)

      set({
        accessToken: token,
        user: { id: decoded.sub, email: decoded.email, role: decoded.role },
        onLoading: false,
      })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al iniciar sesión'
      set({ onLoading: false, onError: true, error: message })
    }
  },

  authLogout: async () => {
    set({ onLoading: true })
    try {
      await authService.logout()
    } catch {
      // Ignorar error del servidor al hacer logout
    } finally {
      set({ accessToken: null, user: null, onLoading: false, onError: false, error: '' })
    }
  },

  authMe: async () => {
    set({ onLoading: true, onError: false, error: '' })
    try {
      const { data: response } = await authService.me()
      if (!response.success || !response.data) throw new Error(response.error ?? 'No autenticado')
      set({ user: response.data, onLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al obtener perfil'
      set({ onLoading: false, onError: true, error: message, accessToken: null, user: null })
    }
  },

  setAccessToken: (token: string) => {
    const decoded = jwtDecode<ITokenPayload>(token)
    set({
      accessToken: token,
      user: { id: decoded.sub, email: decoded.email, role: decoded.role },
    })
  },

  logout: () => {
    set({ accessToken: null, user: null, onLoading: false, onError: false, error: '' })
  },
}))
