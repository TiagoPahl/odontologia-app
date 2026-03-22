"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "../../lib/supabase"
import AppShell from "../../components/AppShell"

export default function NovoPaciente() {
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    telefono: "",
    domicilio: ""
  })

  async function salvarPaciente() {
    if (!form.nombre || !form.apellido) {
      alert("Preencha nombre y apellido")
      return
    }

    setLoading(true)

    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.user) {
      alert("Usuário não autenticado")
      setLoading(false)
      return
    }

    const ownerId = session.user.id

    const { error } = await supabase
      .from("pacientes")
      .insert([
        {
          nombre: form.nombre,
          apellido: form.apellido,
          dni: form.dni,
          telefono: form.telefono,
          domicilio: form.domicilio,
          owner_id: ownerId
        }
      ])

    setLoading(false)

    if (error) {
      console.log("Erro ao salvar paciente:", error)
      alert(`Erro ao salvar paciente: ${error.message}`)
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <AppShell>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white w-full max-w-2xl rounded-xl shadow-md p-8">
          <h1 className="text-2xl font-bold mb-6">Registro de Paciente</h1>

          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 mb-3">
              Datos personales
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Nombre</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Apellido</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  value={form.apellido}
                  onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">DNI</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Teléfono</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm text-gray-600">Domicilio</label>
                <input
                  className="w-full border rounded-lg p-3 mt-1"
                  value={form.domicilio}
                  onChange={(e) => setForm({ ...form, domicilio: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button
            onClick={salvarPaciente}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {loading ? "Guardando..." : "Guardar Paciente"}
          </button>
        </div>
      </div>
    </AppShell>
  )
}