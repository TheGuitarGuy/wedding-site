import { useCallback, useEffect, useState } from 'react'

const root = document.documentElement
const isDark = () => root.classList.contains('dark')

// Light/dark theme. The initial class is set by a script in index.html (saved choice, else system);
// toggling saves the choice so it sticks across visits.
export default function useTheme() {
  const [dark, setDark] = useState(isDark)

  // keep every component using this hook in sync
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(isDark()))
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const toggle = useCallback(() => {
    const next = !isDark()
    root.classList.add('theme-switching')
    root.classList.toggle('dark', next)
    setTimeout(() => root.classList.remove('theme-switching'), 600)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {}
  }, [])

  return { dark, toggle }
}
