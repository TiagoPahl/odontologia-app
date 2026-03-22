"use client"
import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"

export default function HistoricoClinico({
  pacienteId,
  dente,
  face,
  onClose
}) {
  const [historico, setHistorico] = useState([])
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    data: new Date().toISOString().slice(0, 10),
    procedimento: "",
    observacao: ""
  })

  useEffect(() => {
    if (pacienteId && dente && face) {
      carregarHistorico()
    }
  }, [pacienteId, dente, face])

  async function carregarHistorico() {
    const { data, error } = await supabase
      .from("historico_clinico")
      .select("*")
      .eq("paciente_id", pacienteId)
      .eq("dente", dente)
      .eq("face", face)
      .order("data", { ascending: false })
      .order("created_at", { ascending: false })

    if (error) {
      console.log("Erro ao carregar histórico:", error)
      return
    }

    setHistorico(data || [])
  }

  async function salvarRegistro() {
    if (!form.procedimento.trim()) {
      alert("Informe o procedimento")
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from("historico_clinico")
      .insert([
        {
          paciente_id: pacienteId,
          dente,
          face,
          data: form.data,
          procedimento: form.procedimento,
          observacao: form.observacao
        }
      ])

    setLoading(false)

    if (error) {
      console.log("Erro ao salvar histórico:", error)
      alert("Erro ao salvar histórico")
      return
    }

    setForm({
      data: new Date().toISOString().slice(0, 10),
      procedimento: "",
      observacao: ""
    })

    carregarHistorico()
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold">
            Histórico clínico
          </h3>
          <p className="text-sm text-gray-500">
            Dente {dente} • Face {face}
          </p>
        </div>

        <button
          onClick={onClose}
          className="text-sm px-3 py-1 rounded border hover:bg-gray-50"
        >
          Fechar
        </button>
      </div>

      <div className="grid gap-3 mb-6">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Data</label>
          <input
            type="date"
            value={form.data}
            onChange={(e) => setForm({ ...form, data: e.target.value })}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Procedimento</label>
          <input
            type="text"
            value={form.procedimento}
            onChange={(e) => setForm({ ...form, procedimento: e.target.value })}
            placeholder="Ex.: cárie, restauração, canal, coroa..."
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Observação</label>
          <textarea
            value={form.observacao}
            onChange={(e) => setForm({ ...form, observacao: e.target.value })}
            placeholder="Detalhes clínicos"
            className="w-full border rounded-lg p-3 min-h-24"
          />
        </div>

        <button
          onClick={salvarRegistro}
          disabled={loading}
          className="bg-blue-600 text-white rounded-lg py-3 hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Salvando..." : "Salvar registro"}
        </button>
      </div>

      <div>
        <h4 className="font-semibold mb-3">Registros anteriores</h4>

        {historico.length === 0 ? (
          <p className="text-sm text-gray-500">
            Nenhum registro para esta face.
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
  )
}
