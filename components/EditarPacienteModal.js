"use client"
import { useEffect, useState } from "react"
import { createClient } from "../lib/supabase"

export default function EditarPacienteModal({
  aberto,
  onClose,
  paciente,
  onSaved
}) {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
const [form, setForm] = useState({
  nombre: "",
  apellido: "",
  dni: "",
  telefono: "",
  domicilio: "",
  obra_social: "",
  numero_obra_social: "",
  fecha_nacimiento: "",
  comentarios_generales: ""
})

  useEffect(() => {
    if (!paciente) return

setForm({
  nombre: paciente.nombre || "",
  apellido: paciente.apellido || "",
  dni: paciente.dni || "",
  telefono: paciente.telefono || "",
  domicilio: paciente.domicilio || "",
  obra_social: paciente.obra_social || "",
  numero_obra_social: paciente.numero_obra_social || "",
  fecha_nacimiento: paciente.fecha_nacimiento || "",
  comentarios_generales: paciente.comentarios_generales || ""
})
  }, [paciente])

  async function salvar() {
    if (!paciente?.id) {
      alert("Paciente inválido")
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from("pacientes")
.update({
  nombre: form.nombre,
  apellido: form.apellido,
  dni: form.dni,
  telefono: form.telefono,
  domicilio: form.domicilio,
  obra_social: form.obra_social,
  numero_obra_social: form.numero_obra_social,
  fecha_nacimiento: form.fecha_nacimiento || null,
  comentarios_generales: form.comentarios_generales
})
      .eq("id", paciente.id)

    setLoading(false)

    if (error) {
      console.log("Erro ao editar paciente:", error)
      alert(`Erro ao salvar: ${error.message}`)
      return
    }

    if (onSaved) onSaved()
    onClose()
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
        className={`fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
          aberto ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Editar paciente</h2>
              <p className="text-sm text-gray-500">
                Actualice los datos personales
              </p>
            </div>

            <button
              onClick={onClose}
              className="px-3 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cerrar
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Campo
                label="Nombre"
                value={form.nombre}
                onChange={(v) => setForm({ ...form, nombre: v })}
              />

              <Campo
                label="Apellido"
                value={form.apellido}
                onChange={(v) => setForm({ ...form, apellido: v })}
              />

              <Campo
                label="DNI"
                value={form.dni}
                onChange={(v) => setForm({ ...form, dni: v })}
              />

              <Campo
                label="Teléfono"
                value={form.telefono}
                onChange={(v) => setForm({ ...form, telefono: v })}
              />

              <div className="md:col-span-2">
                <Campo
                  label="Domicilio"
                  value={form.domicilio}
                  onChange={(v) => setForm({ ...form, domicilio: v })}
                />
              </div>

              <Campo
                label="Obra Social"
                value={form.obra_social}
                onChange={(v) => setForm({ ...form, obra_social: v })}
              />

              <Campo
                label="Nº Obra Social"
                value={form.numero_obra_social}
                onChange={(v) =>
                  setForm({ ...form, numero_obra_social: v })
                }
              />

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Fecha de Nacimiento
                </label>
                <input
                  type="date"
                  value={form.fecha_nacimiento}
                  onChange={(e) =>
                    setForm({ ...form, fecha_nacimiento: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                />
              </div>
			  
			  <div className="md:col-span-2">
  <label className="block text-sm text-gray-600 mb-1">
    Observaciones generales
  </label>
  <textarea
    value={form.comentarios_generales}
    onChange={(e) =>
      setForm({ ...form, comentarios_generales: e.target.value })
    }
    className="w-full border rounded-lg p-3 min-h-32"
    placeholder="Ej.: toma anticoagulante, alergia a penicilina, hipertension, observaciones importantes..."
  />
</div>
            </div>
          </div>

          <div className="p-6 border-t flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-3 rounded-lg border hover:bg-gray-50"
            >
              Cancelar
            </button>

            <button
              onClick={salvar}
              disabled={loading}
              className="px-4 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

function Campo({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-lg p-3"
      />
    </div>
  )
}