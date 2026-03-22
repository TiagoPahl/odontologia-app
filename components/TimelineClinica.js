"use client"
import { useEffect, useState } from "react"
import { createClient } from "../lib/supabase"

function nomeFace(face) {
  switch (face) {
    case "oclusal_incisal":
      return "Oclusal / Incisal"
    case "mesial":
      return "Mesial"
    case "distal":
      return "Distal"
    case "vestibular":
      return "Vestibular"
    case "lingual_palatina":
      return "Lingual / Palatina"
    default:
      return face
  }
}

function corEstado(estado) {
  switch (estado) {
    case "problema":
      return "border-red-500 bg-red-50"
    case "restaurado":
      return "border-blue-500 bg-blue-50"
    case "ausente":
      return "border-gray-500 bg-gray-100"
    default:
      return "border-gray-300 bg-white"
  }
}

function labelEstado(e) {
  switch (e) {
    case "problema":
      return "Necessita tratamiento"
    case "restaurado":
      return "Tratamiento realizado"
    case "ausente":
      return "Ausente"
    default:
      return "Normal"
  }
}

export default function TimelineClinica({ pacienteId, refreshKey }) {
  const [registros, setRegistros] = useState([])
  const supabase = createClient()

	useEffect(() => {
	carregar()
	}, [pacienteId, refreshKey])

  async function carregar() {
    const { data, error } = await supabase
      .from("historico_clinico")
      .select("*")
      .eq("paciente_id", pacienteId)
      .order("data", { ascending: false })
      .order("created_at", { ascending: false })

    if (error) {
      console.log("Erro ao carregar timeline:", error)
      return
    }

    setRegistros(data || [])
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">Historia clínica</h2>

      {registros.length === 0 ? (
        <p className="text-sm text-gray-500">
          Nenhum registro clínico encontrado.
        </p>
      ) : (
        <div className="space-y-4">
          {registros.map((r) => (
            <div
			key={r.id}
			className={`border-l-4 pl-4 py-2 rounded-r-lg ${corEstado(r.estado)}`}
			>
              <p className="font-semibold">{r.procedimento}</p>

              <p className="text-sm text-gray-500">
                Dente {r.dente} • Face {nomeFace(r.face)} • {r.data}
              </p>
			  
			  <p className="text-xs mt-1 font-medium">
				{labelEstado(r.estado)}
				</p>

              {r.observacao ? (
                <p className="text-sm text-gray-700 mt-1">
                  {r.observacao}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}