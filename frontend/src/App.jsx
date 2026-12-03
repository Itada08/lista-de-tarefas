import { useEffect, useState } from 'react'
import { apiGet, apiPost, apiPut, apiDelete } from './api'
import TaskForm from './components/TaskForm'
import TaskItem from './components/TaskItem'
import Filter from './components/Filter'

const LIMITE = 10

export default function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('todas')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [recarregar, setRecarregar] = useState(0) // muda para refazer a busca
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: LIMITE, totalPages: 0 })

  // Busca a lista ao abrir, quando o filtro muda e depois de cada ação.
  useEffect(() => {
    const controller = new AbortController()

    async function carregar() {
      try {
        setCarregando(true)
        setErro('')
        const params = new URLSearchParams({ page, limit: LIMITE, sort: '-criadaEm' })
        if (filter !== 'todas') params.set('status', filter)
        const dados = await apiGet(`/tasks?${params}`, { signal: controller.signal })
        // Se a página ficou vazia (ex.: excluiu o último item dela), volta uma.
        if (dados.data.length === 0 && dados.meta.totalPages > 0 && page > dados.meta.totalPages) {
          setPage(dados.meta.totalPages)
          return
        }
        setTasks(dados.data)
        setMeta(dados.meta)
      } catch (e) {
        if (e.name === 'AbortError') return // requisição cancelada, não é erro
        setErro(e.message)
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }

    carregar()
    return () => controller.abort() // cancela se o filtro mudar ou a tela sair
  }, [filter, page, recarregar])

  // Executa a ação, mostra o erro se falhar e recarrega a lista.
  async function executar(acao) {
    try {
      setErro('')
      await acao()
      setRecarregar((n) => n + 1)
    } catch (e) {
      setErro(e.message)
    }
  }

  const criar = (dados) => executar(() => apiPost('/tasks', dados))
  const editar = (id, dados) => executar(() => apiPut(`/tasks/${id}`, dados))
  const alternar = (task) =>
    executar(() => apiPut(`/tasks/${task.id}`, { concluida: !task.concluida }))
  const excluir = (id) => executar(() => apiDelete(`/tasks/${id}`))

  return (
    <main className="container">
      <h1>Lista de Tarefas</h1>

      <TaskForm onSubmit={criar} />
      <Filter
        value={filter}
        onChange={(novo) => {
          setFilter(novo)
          setPage(1)
        }}
      />

      {erro && <p className="error" role="alert">{erro}</p>}
      {carregando && <p className="empty">Carregando...</p>}

      <ul className="list">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={alternar}
            onEdit={editar}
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
    </main>
  )
}
