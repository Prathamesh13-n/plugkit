import { createContext, useContext } from 'react'

export const ThemeContext = createContext(null)

/**
 * @returns {{
 *   theme: 'light' | 'dark' | 'system',   what the person chose
 *   resolvedTheme: 'light' | 'dark',       what is on screen
 *   setTheme: (theme, options?: { origin?: Element | { x: number, y: number } }) => void,
 *   toggle: (origin?) => void,             flips between light and dark
 * }}
 */
export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used inside <ThemeProvider>.')
  return value
}
