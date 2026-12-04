import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiPost, apiPut, apiDelete } from './api'
import TaskForm from './components/TaskForm'
import TaskItem from './components/TaskItem'
import Filter from './components/Filter'
import Busca from './components/Busca'
import { filtrarTarefas, correspondeFiltro, recalcularMeta } from './utils/tarefas'

const LIMITE = 10

export default function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('todas')
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: LIMITE, totalPages: 0 })
  const [editando, setEditando] = useState(null) // tarefa em edição (ou null = modo cadastrar)

  // GET da lista: só no primeiro render e quando o filtro de status ou a página mudam.
  // Criar, editar e excluir NÃO refazem o GET: atualizam o estado (RF02, RF03, RF04).
  useEffect(() => {
    const controller = new AbortController()

    async function carregar() {
      try {
        setCarregando(true)
        setErro('')
        const params = new URLSearchParams({ page, limit: LIMITE, sort: '-criadaEm' })
        if (filter !== 'todas') params.set('status', filter)
        const resposta = await apiGet(`/tasks?${params}`, { signal: controller.signal })
        // Se a página ficou vazia (ex.: excluiu o último item dela), volta uma.
        if (resposta.data.length === 0 && page > 1) {
          setPage(Math.max(1, Math.min(page - 1, resposta.meta.totalPages || 1)))
          return
        }
        setTasks(resposta.data)
        setMeta(resposta.meta)
      } catch (e) {
        if (e.name === 'AbortError') return // requisição cancelada, não é erro
        setErro(e.message)
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }

    carregar()
    return () => controller.abort()
  }, [filter, page])

  // RF05: busca no cliente, sem nova requisição.
  const visiveis = useMemo(() => filtrarTarefas(tasks, busca), [tasks, busca])

  // Tira uma tarefa da lista (excluída ou que saiu do filtro) e ajusta o total.
  function removerDoEstado(id) {
    setTasks((atual) => atual.filter((t) => t.id !== id))
    setMeta((m) => recalcularMeta(m, m.total - 1))
    // Se era o último item de uma página que não é a primeira, volta uma página.
    if (tasks.length === 1 && page > 1) setPage((p) => p - 1)
  }

  // RF02: POST e inclusão no estado (sem GET).
  async function criar(dados) {
    try {
      setErro('')
      const nova = await apiPost('/tasks', dados)
      if (correspondeFiltro(nova, filter)) {
        setMeta((m) => recalcularMeta(m, m.total + 1))
        // A lista está ordenada por -criadaEm, então a nova fica no topo da página 1.
        if (page === 1) setTasks((atual) => [nova, ...atual].slice(0, LIMITE))
      }
      return true
    } catch (e) {
      setErro(e.message)
      return false
    }
  }

  // RF03: PUT e troca do item no estado com map (sem GET).
  async function editar(id, dados) {
    try {
      setErro('')
      const atualizada = await apiPut(`/tasks/${id}`, dados)
      if (correspondeFiltro(atualizada, filter)) {
        setTasks((atual) => atual.map((t) => (t.id === id ? atualizada : t)))
      } else {
        removerDoEstado(id) // ex.: concluiu uma tarefa estando no filtro "pendentes"
      }
      return true
    } catch (e) {
      setErro(e.message)
      return false
    }
  }

  // RF04: DELETE e remoção do estado com filter (sem GET).
  async function excluir(id) {
    try {
      setErro('')
      await apiDelete(`/tasks/${id}`)
      removerDoEstado(id)
      if (editando?.id === id) setEditando(null)
    } catch (e) {
      setErro(e.message)
    }
  }

  async function salvarFormulario(dados) {
    if (!editando) return criar(dados)
    const ok = await editar(editando.id, dados)
    if (ok) setEditando(null)
    return ok
  }

  const alternar = (task) => editar(task.id, { concluida: !task.concluida })

  return (
    <main className="container">
      <h1>Lista de Tarefas</h1>

      {/* key força o formulário a reiniciar ao entrar/sair do modo edição */}
      <TaskForm
        key={editando ? editando.id : 'novo'}
        tarefaEmEdicao={editando}
        onSubmit={salvarFormulario}
        onCancel={() => setEditando(null)}
      />

      <Filter
        value={filter}
        onChange={(novo) => {
          setFilter(novo)
          setPage(1)
        }}
      />
      <Busca value={busca} onChange={setBusca} />

      {erro && <p className="error" role="alert">{erro}</p>}
      {carregando && <p className="empty">Carregando...</p>}

      <ul className="list">
        {visiveis.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={alternar}
            onEdit={setEditando}
            onDelete={excluir}
          />
        ))}
      </ul>

      {meta.totalPages > 1 && (
        <nav className="filter" aria-label="Paginação">
          <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
            Anterior
          </button>
          <span className="empty">Página {meta.page} de {meta.totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= meta.totalPages}>
            Próxima
          </button>
        </nav>
      )}

      {!carregando && !erro && tasks.length === 0 && (
        <p className="empty">Nenhuma tarefa por aqui. Adicione a primeira acima.</p>
      )}
      {!carregando && tasks.length > 0 && visiveis.length === 0 && (
        <p className="empty">Nenhuma tarefa encontrada para a busca.</p>
      )}
    </main>
  )
}