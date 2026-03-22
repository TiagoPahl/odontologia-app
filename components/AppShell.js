"use client"
import AppHeader from "./AppHeader"

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader />
      <main>{children}</main>
    </div>
  )
}