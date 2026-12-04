import { useState } from 'react'
import { validarTarefa } from '../utils/tarefas'

export default function TaskForm({ tarefaEmEdicao = null, onSubmit, onCancel }) {
  const [titulo, setTitulo] = useState(tarefaEmEdicao?.titulo ?? '')
  const [descricao, setDescricao] = useState(tarefaEmEdicao?.descricao ?? '')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const editando = Boolean(tarefaEmEdicao)

  async function handleSubmit(e) {
    e.preventDefault()

    let dados
    try {
      dados = validarTarefa({ titulo, descricao })
    } catch (err) {
      setErro(err.message)
      return
    }

    setErro('')
    setEnviando(true)
    try {
      const aceito = await onSubmit(dados)
      if (aceito && !editando) {
        setTitulo('')
        setDescricao('')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form" noValidate>
      <input
        placeholder="Título"
        aria-label="Título"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />
      <input
        placeholder="Descrição (opcional)"
        aria-label="Descrição"
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
      />
      <button type="submit" className="primary" disabled={enviando}>
        {editando ? 'Salvar alterações' : 'Adicionar tarefa'}
      </button>
      {editando && (
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
      )}
      {erro && (
        <p className="form-error" role="alert">
          {erro}
        </p>
      )}
    </form>
  )
}
