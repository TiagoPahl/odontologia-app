"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "../lib/supabase"

export default function AuthGuard({ children }) {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    async function verificar() {
      const { data } = await supabase.auth.getSession()

      if (!data.session) {
        router.push("/login")
        return
      }

      setChecking(false)
    }

    verificar()
  }, [router])

  if (checking) {
    return <div className="p-6">Verificando acesso...</div>
  }

  return children
}