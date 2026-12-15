import { createContext, useContext } from 'react'

export const DashboardSettingsContext = createContext(null)

export function useDashboardSettings() {
  const settings = useContext(DashboardSettingsContext)
  if (!settings) {
    throw new Error('Dashboard settings must be used inside DashboardLayout.')
  }
  return settings
}
