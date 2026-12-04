import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import TaskForm from './TaskForm'

describe('TaskForm', () => {
  it('mostra erro e não chama onSubmit quando o título está vazio', () => {
    const onSubmit = vi.fn()
    render(<TaskForm onSubmit={onSubmit} />)

    fireEvent.submit(screen.getByRole('button', { name: 'Adicionar tarefa' }))

    expect(screen.getByRole('alert')).toHaveTextContent('O título é obrigatório.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('envia campos limpos e limpa o formulário após sucesso', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true)
    render(<TaskForm onSubmit={onSubmit} />)
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: '  Comprar pão  ' } })
    fireEvent.change(screen.getByLabelText('Descrição'), { target: { value: '  Na padaria  ' } })

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar tarefa' }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ titulo: 'Comprar pão', descricao: 'Na padaria' })
    })
    expect(screen.getByLabelText('Título')).toHaveValue('')
    expect(screen.getByLabelText('Descrição')).toHaveValue('')
  })

  it('preenche o modo edição e permite cancelar', () => {
    const onCancel = vi.fn()
    render(
      <TaskForm
        tarefaEmEdicao={{ id: '1', titulo: 'Estudar', descricao: 'Matemática' }}
        onSubmit={vi.fn()}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByLabelText('Título')).toHaveValue('Estudar')
    expect(screen.getByLabelText('Descrição')).toHaveValue('Matemática')
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })
})
