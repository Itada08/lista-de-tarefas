import { describe, expect, it } from 'vitest'
import {
  correspondeFiltro,
  filtrarTarefas,
  recalcularMeta,
  validarTarefa,
} from './tarefas'

const tarefas = [
  { titulo: 'Revisar Português', descricao: 'Estudar acentuação', concluida: false },
  { titulo: 'Comprar pão', descricao: 'Padaria da esquina', concluida: true },
]

describe('funções de tarefas', () => {
  it('valida e remove espaços externos dos campos', () => {
    expect(validarTarefa({ titulo: '  Estudar  ', descricao: '  prova  ' })).toEqual({
      titulo: 'Estudar',
      descricao: 'prova',
    })
  })

  it('rejeita título vazio ou só com espaços', () => {
    expect(() => validarTarefa({ titulo: '   ' })).toThrow('O título é obrigatório.')
  })

  it('filtra por título ou descrição sem diferenciar caixa e acentos', () => {
    expect(filtrarTarefas(tarefas, 'portugues')).toEqual([tarefas[0]])
    expect(filtrarTarefas(tarefas, 'PADARIA')).toEqual([tarefas[1]])
  })

  it('devolve todas as tarefas quando o termo está vazio', () => {
    expect(filtrarTarefas(tarefas, '  ')).toBe(tarefas)
  })

  it('corresponde aos filtros de status', () => {
    expect(correspondeFiltro(tarefas[0], 'pendentes')).toBe(true)
    expect(correspondeFiltro(tarefas[1], 'concluidas')).toBe(true)
    expect(correspondeFiltro(tarefas[0], 'todas')).toBe(true)
  })

  it('recalcula total e páginas, sem permitir total negativo', () => {
    const meta = { total: 11, page: 2, limit: 10, totalPages: 2 }
    expect(recalcularMeta(meta, 20)).toEqual({ ...meta, total: 20, totalPages: 2 })
    expect(recalcularMeta(meta, -1)).toEqual({ ...meta, total: 0, totalPages: 0 })
  })
})
