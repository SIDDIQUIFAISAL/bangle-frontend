import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const TitleContext = createContext<{ title: string; setTitle: (title: string) => void } | null>(null)

export function PageTitleProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState('')
  return <TitleContext value={{ title, setTitle }}>{children}</TitleContext>
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePageTitleValue = () => useContext(TitleContext)?.title ?? ''

/** Sets the header title and the browser tab title for the current page. */
// eslint-disable-next-line react-refresh/only-export-components
export function usePageTitle(title: string) {
  const context = useContext(TitleContext)
  const setTitle = context?.setTitle
  useEffect(() => {
    setTitle?.(title)
    document.title = `${title} · Maison Ora Admin`
  }, [title, setTitle])
}
