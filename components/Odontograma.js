"use client"
import { useEffect, useState } from "react"
import { createClient } from "../lib/supabase"
import PainelClinicoLateral from "./PainelClinicoLateral"


const superiorDireita = [18, 17, 16, 15, 14, 13, 12, 11]
const superiorEsquerda = [21, 22, 23, 24, 25, 26, 27, 28]
const inferiorDireita = [48, 47, 46, 45, 44, 43, 42, 41]
const inferiorEsquerda = [31, 32, 33, 34, 35, 36, 37, 38]

const decSupDireita = [55, 54, 53, 52, 51]
const decSupEsquerda = [61, 62, 63, 64, 65]
const decInfDireita = [85, 84, 83, 82, 81]
const decInfEsquerda = [71, 72, 73, 74, 75]

function corFace(valor) {
  switch (valor) {
    case "problema":
      return "#ef4444"
    case "restaurado":
      return "#3b82f6"
    case "ausente":
      return "#9ca3af"
    default:
      return "#ffffff"
  }
}

function DenteSVG({ numero, estado, onFaceClick }) {
  const get = (face) => estado[`${numero}-${face}`]

  const ausente =
    get("oclusal_incisal") === "ausente" &&
    get("mesial") === "ausente" &&
    get("lingual_palatina") === "ausente" &&
    get("distal") === "ausente" &&
    get("vestibular") === "ausente"

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="70" height="70" viewBox="0 0 100 100" className="drop-shadow-sm">
        <polygon
          points="35,10 65,10 55,30 45,30"
          fill={corFace(get("vestibular"))}
          stroke="#374151"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onFaceClick(numero, "vestibular")}
        />

        <polygon
          points="10,35 30,45 30,55 10,65"
          fill={corFace(get("distal"))}
          stroke="#374151"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onFaceClick(numero, "distal")}
        />

        <rect
          x="35"
          y="35"
          width="30"
          height="30"
          fill={corFace(get("oclusal_incisal"))}
          stroke="#374151"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onFaceClick(numero, "oclusal_incisal")}
        />

        <polygon
          points="70,45 90,35 90,65 70,55"
          fill={corFace(get("mesial"))}
          stroke="#374151"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onFaceClick(numero, "mesial")}
        />

        <polygon
          points="45,70 55,70 65,90 35,90"
          fill={corFace(get("lingual_palatina"))}
          stroke="#374151"
          strokeWidth="2"
          className="cursor-pointer"
          onClick={() => onFaceClick(numero, "lingual_palatina")}
        />

        <rect
          x="8"
          y="8"
          width="84"
          height="84"
          rx="10"
          ry="10"
          fill="none"
          stroke="#d1d5db"
          strokeWidth="1.5"
        />

        {ausente && (
          <>
            <line x1="15" y1="15" x2="85" y2="85" stroke="#111827" strokeWidth="4" />
            <line x1="85" y1="15" x2="15" y2="85" stroke="#111827" strokeWidth="4" />
          </>
        )}
      </svg>

      <span className="text-xs font-semibold">{numero}</span>
    </div>
  )
}

export default function Odontograma({ pacienteId, onRegistroSalvo, triggerNovoRegistro }) {
  const [estado, setEstado] = useState({})
  const [selecionado, setSelecionado] = useState(null)
  const supabase = createClient()

  useEffect(() => {
    carregar()
  }, [pacienteId])
  
  useEffect(() => {
  if (triggerNovoRegistro > 0) {
    setSelecionado({ dente: null, face: null })
  }
}, [triggerNovoRegistro])

  async function carregar() {
    const { data, error } = await supabase
      .from("odontograma")
      .select("*")
      .eq("paciente_id", pacienteId)

    if (error) {
      console.log("Erro ao carregar odontograma:", error)
      return
    }

    const mapa = {}
    ;(data || []).forEach((item) => {
      mapa[`${item.dente}-${item.face}`] = item.estado
    })
    setEstado(mapa)
  }

  function abrirPainel(dente, face) {
    setSelecionado({ dente, face })
  }

  function renderDentes(lista) {
    return lista.map((numero) => (
      <DenteSVG
        key={numero}
        numero={numero}
        estado={estado}
        onFaceClick={abrirPainel}
      />
    ))
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">Odontograma clínico</h2>
          <p className="text-sm text-gray-500 mt-1">
            Click em uma cara para abrir el registro clínico lateral.
          </p>
        </div>

        <div className="flex flex-wrap gap-6 mb-8 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border bg-white" />
            <span>Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border bg-red-500" />
            <span>Necesita tratamiento</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border bg-blue-500" />
            <span>Tratamiento realizado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border bg-gray-400" />
            <span>Ausente</span>
          </div>
        </div>

<div className="flex flex-col items-center gap-16">

  {/* ===== PERMANENTES SUPERIORES ===== */}
  <div className="flex flex-col items-center gap-6">
    <div className="text-sm text-gray-500 font-semibold">
      Denticion permanente superior
    </div>

    <div className="flex gap-2">
      {renderDentes(superiorDireita)}
    </div>

    <div className="flex gap-2">
      {renderDentes(superiorEsquerda)}
    </div>
  </div>
  
    {/* ===== PERMANENTES INFERIORES ===== */}
  <div className="flex flex-col items-center gap-6">
    <div className="text-sm text-gray-500 font-semibold">
      Denticion permanente inferior
    </div>

    <div className="flex gap-2">
      {renderDentes(inferiorDireita)}
    </div>

    <div className="flex gap-2">
      {renderDentes(inferiorEsquerda)}
    </div>
  </div>

  {/* ===== DECÍDUOS SUPERIORES ===== */}
  <div className="flex flex-col items-center gap-6">
    <div className="text-sm text-gray-400 font-semibold">
      Denticion temporaria superior
    </div>

    <div className="flex gap-2">
      {renderDentes(decSupDireita)}
    </div>

    <div className="flex gap-2">
      {renderDentes(decSupEsquerda)}
    </div>
  </div>

  {/* ===== DECÍDUOS INFERIORES ===== */}
  <div className="flex flex-col items-center gap-6">
    <div className="text-sm text-gray-400 font-semibold">
      Denticion temporaria inferior
    </div>

    <div className="flex gap-2">
      {renderDentes(decInfDireita)}
    </div>

    <div className="flex gap-2">
      {renderDentes(decInfEsquerda)}
    </div>
  </div>



</div>
      </div>

     <PainelClinicoLateral
  aberto={!!selecionado}
  onClose={() => setSelecionado(null)}
  pacienteId={pacienteId}
  dente={selecionado?.dente}
  face={selecionado?.face}
  onSaved={() => {
    carregar()
    if (onRegistroSalvo) onRegistroSalvo()
  }}
/>
    </>
  )
}