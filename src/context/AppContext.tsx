import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { resetMilestoneDismissed } from '../lib/milestones'
import {
  createSale,
  loadSales,
  loadSettings,
  saveSales,
  saveSettings,
} from '../lib/storage'
import { DEMO_SETTINGS, type Sale, type Settings } from '../types'

interface AppContextValue {
  ready: boolean
  settings: Settings
  setSettings: (next: Settings) => void
  patchSettings: (partial: Partial<Settings>) => void
  sales: Sale[]
  deleteSale: (id: string) => void
  clearAllSales: () => void
  amount: string
  setAmount: (v: string) => void
  purpose: string
  setPurpose: (v: string) => void
  qrOpen: boolean
  openQr: () => void
  closeQr: (logSale: boolean) => void
  /** Clear amount and restore purposeTemplate for the next sale. */
  resetSale: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [settings, setSettingsState] = useState<Settings>(DEMO_SETTINGS)
  const [sales, setSales] = useState<Sale[]>([])
  const [amount, setAmount] = useState('')
  const [purpose, setPurpose] = useState(DEMO_SETTINGS.purposeTemplate)
  const [qrOpen, setQrOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const [s, list] = await Promise.all([loadSettings(), loadSales()])
      if (cancelled) return
      setSettingsState(s)
      setSales(list)
      setPurpose(s.purposeTemplate)
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const setSettings = useCallback((next: Settings) => {
    setSettingsState(next)
    void saveSettings(next)
  }, [])

  const patchSettings = useCallback((partial: Partial<Settings>) => {
    setSettingsState((prev) => {
      const next: Settings = {
        ...prev,
        ...partial,
        theme: partial.theme ? { ...prev.theme, ...partial.theme } : prev.theme,
      }
      void saveSettings(next)
      return next
    })
  }, [])

  const deleteSale = useCallback((id: string) => {
    setSales((prev) => {
      const next = prev.filter((s) => s.id !== id)
      void saveSales(next)
      return next
    })
  }, [])

  const clearAllSales = useCallback(() => {
    setSales([])
    void saveSales([])
    void resetMilestoneDismissed()
  }, [])

  const openQr = useCallback(() => setQrOpen(true), [])

  const resetSale = useCallback(() => {
    setAmount('')
    setPurpose(settings.purposeTemplate)
  }, [settings.purposeTemplate])

  const closeQr = useCallback(
    (logSale: boolean) => {
      if (logSale) {
        const normalized = amount.trim().replace(/\s/g, '').replace(',', '.')
        const value = Number(normalized)
        if (Number.isFinite(value) && value > 0) {
          const sale = createSale(value, purpose.trim())
          setSales((prev) => {
            const next = [sale, ...prev]
            void saveSales(next)
            return next
          })
        }
        setAmount('')
        setPurpose(settings.purposeTemplate)
      }
      setQrOpen(false)
    },
    [amount, purpose, settings.purposeTemplate],
  )

  const value = useMemo(
    () => ({
      ready,
      settings,
      setSettings,
      patchSettings,
      sales,
      deleteSale,
      clearAllSales,
      amount,
      setAmount,
      purpose,
      setPurpose,
      qrOpen,
      openQr,
      closeQr,
      resetSale,
    }),
    [
      ready,
      settings,
      setSettings,
      patchSettings,
      sales,
      deleteSale,
      clearAllSales,
      amount,
      purpose,
      qrOpen,
      openQr,
      closeQr,
      resetSale,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
