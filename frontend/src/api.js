// Helper de API: um único lugar com fetch.
// Por padrão usa /api/v1, que o proxy do Vite (vite.config.js) repassa ao backend
// na porta 3000. Para apontar direto para outro servidor, defina VITE_API_URL
// (ex.: VITE_API_URL=http://localhost:3000/api/v1) e configure CORS_ORIGIN no backend.
const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

// Erro que carrega o status HTTP junto com a mensagem
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// O backend responde erros como { type, message, details? }.
function montarMensagem(dados, status) {
  if (!dados || !dados.message) return `Erro ${status} ao falar com o servidor`
  if (!Array.isArray(dados.details) || dados.details.length === 0) return dados.message
  return dados.details.map((d) => d.mensagem).join(', ')
}

async function requisicao(caminho, { headers, ...opcoes } = {}) {
  let res
  try {
    res = await fetch(BASE_URL + caminho, {
      ...opcoes, // method, body e signal (AbortController) passam por aqui
      headers: { 'Content-Type': 'application/json', ...headers },
    })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ApiError('Não foi possível conectar ao servidor', 0)
  }

  if (res.status === 204) return null // DELETE não devolve corpo

  const dados = await res.json().catch(() => null)

  if (!res.ok) throw new ApiError(montarMensagem(dados, res.status), res.status)

  return dados
}

export const apiGet = (caminho, opcoes) => requisicao(caminho, opcoes)

export const apiPost = (caminho, corpo, opcoes) =>
  requisicao(caminho, { ...opcoes, method: 'POST', body: JSON.stringify(corpo) })

export const apiPut = (caminho, corpo, opcoes) =>
  requisicao(caminho, { ...opcoes, method: 'PUT', body: JSON.stringify(corpo) })

export const apiDelete = (caminho, opcoes) =>
  requisicao(caminho, { ...opcoes, method: 'DELETE' })
