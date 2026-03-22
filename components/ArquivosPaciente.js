"use client"
import { useEffect, useState } from "react"
import { createClient } from "../lib/supabase"

export default function ArquivosPaciente({ pacienteId }) {
  const supabase = createClient()

  const [arquivo, setArquivo] = useState(null)
  const [arquivos, setArquivos] = useState([])
  const [loading, setLoading] = useState(false)
  const [excluindoId, setExcluindoId] = useState(null)

  useEffect(() => {
    if (pacienteId) {
      carregarArquivos()
    }
  }, [pacienteId])

  async function carregarArquivos() {
    const { data, error } = await supabase
      .from("paciente_arquivos")
      .select("*")
      .eq("paciente_id", pacienteId)
      .order("created_at", { ascending: false })

    if (error) {
      console.log("Erro ao carregar arquivos:", error)
      return
    }

    const lista = await Promise.all(
      (data || []).map(async (item) => {
        const signedUrl = await obterUrlPrivada(item.caminho_storage)
        return {
          ...item,
          signedUrl,
        }
      })
    )

    setArquivos(lista)
  }

  async function enviarArquivo() {
    if (!arquivo) {
      alert("Elija un archivo")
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
    const nomeFinal = `${ownerId}/${pacienteId}/${Date.now()}-${arquivo.name}`

    const { error: erroUpload } = await supabase.storage
      .from("pacientes-arquivos")
      .upload(nomeFinal, arquivo)

    if (erroUpload) {
      setLoading(false)
      console.log("Erro no upload:", erroUpload)
      alert(`Erro ao enviar arquivo: ${erroUpload.message}`)
      return
    }

    const payload = {
      paciente_id: pacienteId,
      nome_arquivo: arquivo.name,
      caminho_storage: nomeFinal,
      tipo_arquivo: arquivo.type,
      owner_id: ownerId,
    }

    const { error: erroBanco } = await supabase
      .from("paciente_arquivos")
      .insert([payload])

    setLoading(false)

    if (erroBanco) {
      console.log("Erro ao salvar referência do arquivo:", erroBanco)
      alert(`Arquivo enviado, mas erro ao registrar no banco: ${erroBanco.message}`)
      return
    }

    setArquivo(null)
    const input = document.getElementById("input-arquivo-paciente")
    if (input) input.value = ""

    await carregarArquivos()
    alert("Archivo enviado con éxito")
  }

  async function excluirArquivo(item) {
    const confirmar = window.confirm(`Excluir o arquivo "${item.nome_arquivo}"?`)
    if (!confirmar) return

    setExcluindoId(item.id)

    const { error: erroStorage } = await supabase.storage
      .from("pacientes-arquivos")
      .remove([item.caminho_storage])

    if (erroStorage) {
      setExcluindoId(null)
      console.log("Erro ao excluir do storage:", erroStorage)
      alert(`Erro ao excluir arquivo do storage: ${erroStorage.message}`)
      return
    }

    const { error: erroBanco } = await supabase
      .from("paciente_arquivos")
      .delete()
      .eq("id", item.id)

    setExcluindoId(null)

    if (erroBanco) {
      console.log("Erro ao excluir referência no banco:", erroBanco)
      alert(`Arquivo removido do storage, mas erro ao excluir do banco: ${erroBanco.message}`)
      return
    }

    await carregarArquivos()
  }

  async function obterUrlPrivada(caminho) {
    const { data, error } = await supabase.storage
      .from("pacientes-arquivos")
      .createSignedUrl(caminho, 60 * 5)

    if (error) {
      console.log("Erro ao gerar signed URL:", error)
      return null
    }

    return data.signedUrl
  }

  function ehImagem(tipo) {
    return (tipo || "").startsWith("image/")
  }

  function ehPdf(tipo, nome) {
    return (
      (tipo || "") === "application/pdf" ||
      (nome || "").toLowerCase().endsWith(".pdf")
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Imágenes y archivos
        </h2>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <input
          id="input-arquivo-paciente"
          type="file"
          onChange={(e) => setArquivo(e.target.files?.[0] || null)}
          className="block w-full text-sm text-gray-600"
        />

        <button
          type="button"
          onClick={enviarArquivo}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Enviando..." : "Enviar archivo"}
        </button>
      </div>

      {arquivos.length === 0 ? (
        <p className="text-sm text-gray-500">
          No se enviaron archivos para este paciente.
        </p>
      ) : (
        <div className="space-y-4">
          {arquivos.map((item) => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-xl p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-900">
                    {item.nome_arquivo}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {item.tipo_arquivo || "Tipo não informado"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {item.signedUrl ? (
                    <a
                      href={item.signedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Abrir
                    </a>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Sem acesso
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => excluirArquivo(item)}
                    disabled={excluindoId === item.id}
                    className="text-sm text-red-600 hover:underline disabled:text-gray-400"
                  >
                    {excluindoId === item.id ? "Excluyendo..." : "Excluir"}
                  </button>
                </div>
              </div>

              {ehImagem(item.tipo_arquivo) && item.signedUrl && (
                <img
                  src={item.signedUrl}
                  alt={item.nome_arquivo}
                  className="mt-4 max-h-64 rounded-lg border"
                />
              )}

              {ehPdf(item.tipo_arquivo, item.nome_arquivo) && (
                <div className="mt-4 rounded-lg border bg-gray-50 p-4 text-sm text-gray-600">
                  PDF disponible. Clique em "Abrir" para visualizar.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}