"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "../lib/supabase"

export default function AppHeader() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState("")

  useEffect(() => {
    async function carregarUsuario() {
      const { data } = await supabase.auth.getSession()
	setEmail(data?.session?.user?.email || "")
    }

    carregarUsuario()
  }, [])

  async function sair() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
      return
    }

    router.push("/login")
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-semibold text-gray-900">
            Beltran Odontologia
          </Link>

          <nav className="hidden md:flex items-center gap-4 text-sm text-gray-600">
            <Link href="/" className="hover:text-gray-900">
              Pacientes
            </Link>
            <Link href="/novo-paciente" className="hover:text-gray-900">
              Nuevo paciente
            </Link>
            <Link href="/cadastro-usuario" className="hover:text-gray-900">
              Usuários
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-sm text-gray-500">
            {email || "Usuário logado"}
          </div>

          <button
            onClick={sair}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  )
}