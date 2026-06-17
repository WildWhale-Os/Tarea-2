import { useSupplierStore } from '@/store/zustand/supplier.store'

export const useSupplier = () => {
  const supplierGetAll    = useSupplierStore((s) => s.supplierGetAll)
  const supplierGetByRut  = useSupplierStore((s) => s.supplierGetByRut)
  const supplierUpsert    = useSupplierStore((s) => s.supplierUpsert)
  const supplierRemove    = useSupplierStore((s) => s.supplierRemove)
  const supplierSelect    = useSupplierStore((s) => s.supplierSelect)
  const supplierClearError = useSupplierStore((s) => s.supplierClearError)
  const supplierList      = useSupplierStore((s) => s.supplierList)
  const selectedSupplier  = useSupplierStore((s) => s.selectedSupplier)
  const onLoading         = useSupplierStore((s) => s.onLoading)
  const onError           = useSupplierStore((s) => s.onError)
  const error             = useSupplierStore((s) => s.error)

  return {
    supplierGetAll, supplierGetByRut, supplierUpsert, supplierRemove,
    supplierSelect, supplierClearError,
    supplierList, selectedSupplier, onLoading, onError, error,
  }
}
