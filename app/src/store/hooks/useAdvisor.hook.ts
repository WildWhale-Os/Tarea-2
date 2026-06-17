import { useAdvisorStore } from '@/store/zustand/advisor.store'

export const useAdvisor = () => {
  const advisorGetAll    = useAdvisorStore((s) => s.advisorGetAll)
  const advisorGetByRut  = useAdvisorStore((s) => s.advisorGetByRut)
  const advisorUpsert    = useAdvisorStore((s) => s.advisorUpsert)
  const advisorRemove    = useAdvisorStore((s) => s.advisorRemove)
  const advisorSelect    = useAdvisorStore((s) => s.advisorSelect)
  const advisorClearError = useAdvisorStore((s) => s.advisorClearError)
  const advisorList      = useAdvisorStore((s) => s.advisorList)
  const selectedAdvisor  = useAdvisorStore((s) => s.selectedAdvisor)
  const onLoading        = useAdvisorStore((s) => s.onLoading)
  const onError          = useAdvisorStore((s) => s.onError)
  const error            = useAdvisorStore((s) => s.error)

  return {
    advisorGetAll, advisorGetByRut, advisorUpsert, advisorRemove,
    advisorSelect, advisorClearError,
    advisorList, selectedAdvisor, onLoading, onError, error,
  }
}
