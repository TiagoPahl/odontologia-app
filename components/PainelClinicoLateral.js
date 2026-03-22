"use client"
import { useEffect, useMemo, useState } from "react"
import { createClient } from "../lib/supabase"

const dentesPermanentesSuperioresDireita = [18, 17, 16, 15, 14, 13, 12, 11]
const dentesPermanentesSuperioresEsquerda = [21, 22, 23, 24, 25, 26, 27, 28]
const dentesPermanentesInferioresDireita = [48, 47, 46, 45, 44, 43, 42, 41]
const dentesPermanentesInferioresEsquerda = [31, 32, 33, 34, 35, 36, 37, 38]

const dentesDeciduosSuperioresDireita = [55, 54, 53, 52, 51]
const dentesDeciduosSuperioresEsquerda = [61, 62, 63, 64, 65]
const dentesDeciduosInferioresDireita = [85, 84, 83, 82, 81]
const dentesDeciduosInferioresEsquerda = [71, 72, 73, 74, 75]

const todosDentes = [
  ...dentesPermanentesSuperioresDireita,
  ...dentesPermanentesSuperioresEsquerda,
  ...dentesDeciduosSuperioresDireita,
  ...dentesDeciduosSuperioresEsquerda,
  ...dentesDeciduosInferioresDireita,
  ...dentesDeciduosInferioresEsquerda,
  ...dentesPermanentesInferioresDireita,
  ...dentesPermanentesInferioresEsquerda,
]

const faces = [
  { value: "oclusal_incisal", label: "Oclusal / Incisal" },
  { value: "mesial", label: "Mesial" },
  { value: "distal", label: "Distal" },
  { value: "vestibular", label: "Vestibular" },
  { value: "lingual_palatina", label: "Lingual / Palatina" },
]

function nomeFace(face) {
  const encontrada = faces.find((f) => f.value === face)
  return encontrada ? encontrada.label : face
}

export default function PainelClinicoLateral({
  aberto,
  onClose,
  pacienteId,
  dente,
  face,
  onSaved
}) {
  const [historico, setHistorico] = useState([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const [form, setForm] = useState({
    dente: "",
    face: "",
    data: new Date().toISOString().slice(0, 10),
    procedimento: "",
    observacao: "",
    estado: "problema"
  })

  const denteSelecionado = useMemo(() => {
    return form.dente ? Number(form.dente) : null
  }, [form.dente])

  useEffect(() => {
    if (aberto) {
      setForm((prev) => ({
        ...prev,
        dente: dente ? String(dente) : "",
        face: face || "",
      }))
    }
  }, [aberto, dente, face])

  useEffect(() => {
    if (aberto && pacienteId && form.dente && form.face) {
      carregarHistorico()
    } else {
      setHistorico([])
    }
  }, [aberto, pacienteId, form.dente, form.face])

  async function carregarHistorico() {
    const { data, error } = await supabase
      .from("historico_clinico")
      .select("*")
      .eq("paciente_id", pacienteId)
      .eq("dente", Number(form.dente))
      .eq("face", form.face)
      .order("data", { ascending: false })
      .order("created_at", { ascending: false })

    if (error) {
      console.log("Erro ao carregar histórico:", error)
      return
    }

    setHistorico(data || [])
  }

  async function salvarRegistro() {
    if (!pacienteId) {
      alert("Paciente inválido")
      return
    }

    if (!form.dente) {
      alert("Selecione um dente")
      return
    }

    if (!form.face) {
      alert("Selecione uma face")
      return
    }

    if (!form.procedimento.trim()) {
      alert("Informe o procedimento")
      return
    }

    setLoading(true)

	const {
  data: { session },
} = await supabase.auth.getSession()

if (!session?.user) {
  setLoading(false)
  alert("Usuário não autenticado")
  return
}

const ownerId = session.user.id


    const { error: erroHistorico } = await supabase
      .from("historico_clinico")
      .insert([
        {
          paciente_id: pacienteId,
          dente: Number(form.dente),
          face: form.face,
          data: form.data,
          procedimento: form.procedimento,
          observacao: form.observacao,
          estado: form.estado,
		  owner_id: ownerId 
        }
      ])

    if (erroHistorico) {
      setLoading(false)
      console.log("Erro ao salvar histórico:", erroHistorico)
      alert(`Erro ao salvar histórico: ${erroHistorico.message}`)
      return
    }



    const { error: erroOdontograma } = await supabase
      .from("odontograma")
      .upsert(
        {
          paciente_id: pacienteId,
          dente: Number(form.dente),
          face: form.face,
          estado: form.estado,
		  owner_id: ownerId
        },
        {
          onConflict: "paciente_id,dente,face"
        }
      )

    setLoading(false)

    if (erroOdontograma) {
      console.log("Erro ao salvar odontograma:", erroOdontograma)
      alert(`Histórico salvo, mas houve erro ao atualizar a face: ${erroOdontograma.message}`)
      return
    }

    setForm((prev) => ({
      ...prev,
      data: new Date().toISOString().slice(0, 10),
      procedimento: "",
      observacao: "",
      estado: "problema"
    }))

    await carregarHistorico()

    if (onSaved) onSaved()
  }

  return (
    <>
      {aberto && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
          aberto ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-5 border-b flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold">Registro clínico</h2>
              <p className="text-sm text-gray-500">
                {form.dente ? `Dente ${form.dente}` : "Seleccione el diente"}{" "}
                {form.face ? `• Face ${nomeFace(form.face)}` : ""}
              </p>
            </div>

            <button
              onClick={onClose}
              className="px-3 py-1 border rounded-lg hover:bg-gray-50"
            >
              Cerrar
            </button>
          </div>

          <div className="p-5 space-y-4 border-b">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Diente</label>
                <select
                  value={form.dente}
                  onChange={(e) => setForm({ ...form, dente: e.target.value })}
                  className="w-full border rounded-lg p-3 bg-white"
                >
                  <option value="">Seleccione</option>
                  {todosDentes.map((numero) => (
                    <option key={numero} value={numero}>
                      {numero}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Cara</label>
                <select
                  value={form.face}
                  onChange={(e) => setForm({ ...form, face: e.target.value })}
                  className="w-full border rounded-lg p-3 bg-white"
                >
                  <option value="">Seleccione</option>
                  {faces.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Fecha</label>
              <input
                type="date"
                value={form.data}
                onChange={(e) => setForm({ ...form, data: e.target.value })}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Procedimiento</label>
              <input
                type="text"
                value={form.procedimento}
                onChange={(e) =>
                  setForm({ ...form, procedimento: e.target.value })
                }
                placeholder="Ej.: carie, restauracion, T.C...."
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Estado del diente</label>
              <select
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
                className="w-full border rounded-lg p-3 bg-white"
              >
                <option value="ok">Normal</option>
                <option value="problema">Necesita tratamiento</option>
                <option value="restaurado">Tratamiento realizado</option>
                <option value="ausente">Ausente</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Observacion</label>
              <textarea
                value={form.observacao}
                onChange={(e) =>
                  setForm({ ...form, observacao: e.target.value })
                }
                className="w-full border rounded-lg p-3 min-h-28"
                placeholder="Detalles clínicos"
              />
            </div>

            <button
              onClick={salvarRegistro}
              disabled={loading}
              className="w-full bg-blue-600 text-white rounded-lg py-3 hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? "Guardando..." : "Guardar registro"}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <h3 className="font-semibold mb-3">Historia clinica</h3>

            {!form.dente || !form.face ? (
              <p className="text-sm text-gray-500">
                Seleccione diente y cara para ver la história clinica.
              </p>
            ) : historico.length === 0 ? (
              <p className="text-sm text-gray-500">
                Ningun registro para esta cara.
              </p>
            ) : (
              <div className="space-y-3">
                {historico.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="flex justify-between gap-3">
                      <p className="font-semibold">{item.procedimento}</p>
                      <p className="text-sm text-gray-500">{item.data}</p>
                    </div>

                    {item.observacao ? (
                      <p className="text-sm text-gray-700 mt-2">
                        {item.observacao}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}