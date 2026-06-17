import { useClientStore } from '@/store/zustand/client.store'

export const useClient = () => {
  const clientGetAll    = useClientStore((s) => s.clientGetAll)
  const clientGetByRut  = useClientStore((s) => s.clientGetByRut)
  const clientUpsert    = useClientStore((s) => s.clientUpsert)
  const clientRemove    = useClientStore((s) => s.clientRemove)
  const clientSelect    = useClientStore((s) => s.clientSelect)
  const clientClearError = useClientStore((s) => s.clientClearError)
  const clientList      = useClientStore((s) => s.clientList)
  const selectedClient  = useClientStore((s) => s.selectedClient)
  const onLoading       = useClientStore((s) => s.onLoading)
  const onError         = useClientStore((s) => s.onError)
  const error           = useClientStore((s) => s.error)

  return {
    clientGetAll, clientGetByRut, clientUpsert, clientRemove,
    clientSelect, clientClearError,
    clientList, selectedClient, onLoading, onError, error,
  }
}
