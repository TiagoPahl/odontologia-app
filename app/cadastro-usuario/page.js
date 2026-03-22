"use client"
import { useState } from "react"
import { createClient } from "../../lib/supabase"

export default function CadastroUsuarioPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function cadastrar(e) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    alert("Usuário criado com sucesso. Verifique o email se a confirmação estiver ativada.")
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Criar acesso</h1>
        <p className="text-sm text-gray-500 mb-6">
          Cadastre um usuário para acessar o sistema
        </p>

        <form onSubmit={cadastrar} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-600 text-white py-3 hover:bg-green-700 disabled:bg-gray-400"
          >
            {loading ? "Criando..." : "Criar usuário"}
          </button>
        </form>
      </div>
    </div>
  )
}