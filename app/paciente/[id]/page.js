"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { createClient } from "../../../lib/supabase"
import Odontograma from "../../../components/Odontograma"
import TimelineClinica from "../../../components/TimelineClinica"
import EditarPacienteModal from "../../../components/EditarPacienteModal"
import AppShell from "../../../components/AppShell"
import ArquivosPaciente from "../../../components/ArquivosPaciente"


export default function PacientePage() {
  const params = useParams()
  const pacienteId = params.id

  const [refreshKey, setRefreshKey] = useState(0)
  const [paciente, setPaciente] = useState(null)
  const [loadingPaciente, setLoadingPaciente] = useState(true)
  const [modalEditarAberto, setModalEditarAberto] = useState(false)
  const [novoRegistroKey, setNovoRegistroKey] = useState(0)
   const supabase = createClient()

  function abrirNovoRegistro() {
    setNovoRegistroKey((prev) => prev + 1)
  }

  function atualizarDadosClinicos() {
    setRefreshKey((prev) => prev + 1)
  }

  useEffect(() => {
    if (pacienteId) {
      carregarPaciente()
    }
  }, [pacienteId])

  async function carregarPaciente() {
    setLoadingPaciente(true)

    const { data, error } = await supabase
      .from("pacientes")
      .select("*")
      .eq("id", pacienteId)
      .single()

    if (error) {
      console.log("Erro ao carregar paciente:", error)
      setLoadingPaciente(false)
      return
    }

    setPaciente(data)
    setLoadingPaciente(false)
  }

  function nomeCompleto() {
    if (!paciente) return "Paciente"
    return `${paciente.nombre || ""} ${paciente.apellido || ""}`.trim()
  }

  if (!pacienteId) {
    return (
      <AppShell>
        <div className="p-6">Carregando paciente...</div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <>
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Historia clínica odontológica
                    </p>

                    {loadingPaciente ? (
                      <h1 className="text-2xl font-semibold text-gray-900">
                        Carregando paciente...
                      </h1>
                    ) : paciente ? (
                      <>
                        <h1 className="text-3xl font-semibold text-gray-900">
                          {nomeCompleto()}
                        </h1>
                        <p className="text-sm text-gray-500 mt-2 break-all">
                          ID do paciente: {paciente.id}
                        </p>
                      </>
                    ) : (
                      <h1 className="text-2xl font-semibold text-red-600">
                        Paciente não encontrado
                      </h1>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/"
                      className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      Volver para pacientes
                    </Link>

                    <button
                      type="button"
                      onClick={abrirNovoRegistro}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                    >
                      Nuevo registro clínico
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalEditarAberto(true)}
                      className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      Editar paciente
                    </button>
                  </div>
                </div>
              </div>

              <div className="px-6 py-5">
                {loadingPaciente ? (
                  <p className="text-gray-500">Carregando datos do paciente...</p>
                ) : paciente ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <InfoCard label="DNI" value={paciente.dni} />
                    <InfoCard label="Teléfono" value={paciente.telefono} />
                    <InfoCard label="Domicilio" value={paciente.domicilio} />
                    <InfoCard label="Obra Social" value={paciente.obra_social} />
                    <InfoCard
                      label="Nº Obra Social"
                      value={paciente.numero_obra_social}
                    />
                    <InfoCard
                      label="Fecha de Nacimiento"
                      value={paciente.fecha_nacimiento}
                    />
                    <InfoCard label="Nombre" value={paciente.nombre} />
                    <InfoCard label="Apellido" value={paciente.apellido} />
                  </div>
                ) : (
                  <p className="text-red-500">Paciente não encontrado.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Observaciones generales
                </h2>
              </div>

              {loadingPaciente ? (
                <p className="text-gray-500">Carregando comentários...</p>
              ) : (
                <p className="text-sm text-gray-700 whitespace-pre-line">
                  {paciente?.comentarios_generales || "Ningún comentario general registrado."}
                </p>
              )}
            </div>
			
			<ArquivosPaciente pacienteId={pacienteId} />
			
			
			

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2">
                <Odontograma
                  pacienteId={pacienteId}
                  onRegistroSalvo={atualizarDadosClinicos}
                  triggerNovoRegistro={novoRegistroKey}
                />
              </div>

              <div className="xl:col-span-1">
                <TimelineClinica
                  pacienteId={pacienteId}
                  refreshKey={refreshKey}
                />
              </div>
            </div>
          </div>
        </div>

        <EditarPacienteModal
          aberto={modalEditarAberto}
          onClose={() => setModalEditarAberto(false)}
          paciente={paciente}
          onSaved={carregarPaciente}
        />
      </>
    </AppShell>
  )
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold text-gray-900 mt-1 break-words">
        {value || "-"}
      </p>
    </div>
  )
}