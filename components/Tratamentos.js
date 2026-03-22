"use client"
import { useState } from "react"

export default function Tratamentos() {
  const [lista, setLista] = useState([])

  function adicionar() {
    setLista([
      ...lista,
      { data: "", descricao: "", debe: "", haber: "" }
    ])
  }

  return (
    <div>
      <h3>Tratamentos</h3>

      <button onClick={adicionar}>Adicionar</button>

      {lista.map((t, i) => (
        <div key={i}>
          <input placeholder="Data" />
          <input placeholder="Tratamento" />
          <input placeholder="Debe" />
          <input placeholder="Haber" />
        </div>
      ))}
    </div>
  )
}