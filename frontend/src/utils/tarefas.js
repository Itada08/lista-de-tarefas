function normalizarTexto(valor) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
}

export function validarTarefa({ titulo, descricao = '' }) {
  if (typeof titulo !== 'string' || titulo.trim() === '') {
    throw new Error('O título é obrigatório.')
  }

  return {
    titulo: titulo.trim(),
    descricao: typeof descricao === 'string' ? descricao.trim() : '',
  }
}

export function filtrarTarefas(lista, termo) {
  const busca = normalizarTexto(termo.trim())
  if (!busca) return lista

  return lista.filter((tarefa) =>
    [tarefa.titulo, tarefa.descricao]
      .some((texto) => normalizarTexto(texto || '').includes(busca)),
  )
}

export function correspondeFiltro(tarefa, filtro) {
  if (filtro === 'todas') return true
  if (filtro === 'pendentes') return !tarefa.concluida
  if (filtro === 'concluidas') return tarefa.concluida
  return false
}

export function recalcularMeta(meta, novoTotal) {
  const total = Math.max(0, novoTotal)
  return {
    ...meta,
    total,
    totalPages: Math.ceil(total / meta.limit),
  }
}
