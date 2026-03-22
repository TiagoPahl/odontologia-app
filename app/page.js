"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { createClient } from "../lib/supabase"
import AppShell from "../components/AppShell"


export default function Home() {
  const supabase = createClient()
  const [pacientes, setPacientes] = useState([])
  const [busca, setBusca] = useState("")

  useEffect(() => {
    carregar()
  }, [])

  async function carregar() {
    const { data, error } = await supabase
      .from("pacientes")
      .select("*")
      .order("apellido", { ascending: true })
      .order("nombre", { ascending: true })

    if (error) {
      console.log("Erro ao carregar pacientes:", error)
      return
    }

    setPacientes(data || [])
  }

  const pacientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()

    if (!termo) return pacientes

    return pacientes.filter((p) => {
      const nombre = (p.nombre || "").toLowerCase()
      const apellido = (p.apellido || "").toLowerCase()
      const dni = String(p.dni || "").toLowerCase()

      return (
        nombre.includes(termo) ||
        apellido.includes(termo) ||
        dni.includes(termo)
      )
    })
  }, [pacientes, busca])

  return (
    <AppShell>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold">Pacientes</h1>
              <p className="text-sm text-gray-500 mt-1">
                Busque por nombree, apellido o DNI
              </p>
            </div>

            <Link href="/novo-paciente">
              <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                + Nuevo paciente
              </button>
            </Link>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5 shadow-sm">
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar paciente por nombre, apellido o DNI"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="mb-4 text-sm text-gray-500">
            {pacientesFiltrados.length} paciente(s) encontrado(s)
          </div>

          <div className="space-y-3">
            {pacientesFiltrados.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-gray-500">
                Nenhum paciente encontrado.
              </div>
            ) : (
              pacientesFiltrados.map((p) => (
                <Link key={p.id} href={`/paciente/${p.id}`}>
                  <div className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md cursor-pointer transition">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {p.nombre} {p.apellido}
                        </p>

                        <p className="text-sm text-gray-500 mt-1">
                          DNI: {p.dni || "-"}
                        </p>

                        <p className="text-sm text-gray-500">
                          Teléfono: {p.telefono || "-"}
                        </p>
                      </div>

                      <span className="text-sm text-blue-600 font-medium whitespace-nowrap">
                        Abrir
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}