import { useAuthStore } from '@/store/zustand/auth.store'

export const useAuth = () => {
  const authLogin   = useAuthStore((s) => s.authLogin)
  const authLogout  = useAuthStore((s) => s.authLogout)
  const user        = useAuthStore((s) => s.user)
  const onLoading   = useAuthStore((s) => s.onLoading)
  const onError     = useAuthStore((s) => s.onError)
  const error       = useAuthStore((s) => s.error)

  return { authLogin, authLogout, user, onLoading, onError, error }
}
