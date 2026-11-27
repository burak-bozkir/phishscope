import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { HISTORY_STORAGE_KEY, loadHistory, MAX_ENTRIES, saveHistory, toHistoryEntry } from './history.js'

// Geçmişi bütün sayfaların ortak kullanabilmesi için React Context.
// Analiz sayfası kayıt ekler, Geçmiş ve İstatistikler sayfaları aynı listeyi okur.

const HistoryContext = createContext(null)

export function HistoryProvider({ children }) {
  const [entries, setEntries] = useState(loadHistory)

  // Uygulama iki sekmede açıksa, birinde yapılan değişiklik diğerine de yansır
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === HISTORY_STORAGE_KEY) setEntries(loadHistory())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((change) => {
    setEntries((prev) => {
      const next = change(prev)
      saveHistory(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      entries,
      addResult: (result) => update((prev) => [toHistoryEntry(result), ...prev].slice(0, MAX_ENTRIES)),
      removeEntry: (id) => update((prev) => prev.filter((e) => e.id !== id)),
      clearHistory: () => update(() => []),
    }),
    [entries, update],
  )

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook ile provider aynı dosyada
export function useHistory() {
  const context = useContext(HistoryContext)
  if (!context) throw new Error('useHistory, HistoryProvider içinde kullanılmalı')
  return context
}
