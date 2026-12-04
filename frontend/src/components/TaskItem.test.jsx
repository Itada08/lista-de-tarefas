import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import TaskItem from './TaskItem'

describe('TaskItem', () => {
  it('renderiza os dados e dispara as ações correspondentes', () => {
    const task = {
      id: 'abc123',
      titulo: 'Estudar',
      descricao: 'Revisar a matéria',
      concluida: false,
    }
    const onDelete = vi.fn()
    const onEdit = vi.fn()
    const onToggle = vi.fn()

    render(
      <ul>
        <TaskItem task={task} onDelete={onDelete} onEdit={onEdit} onToggle={onToggle} />
      </ul>,
    )

    expect(screen.getByText('Estudar')).toBeInTheDocument()
    expect(screen.getByText('Revisar a matéria')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }))
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(onToggle).toHaveBeenCalledWith(task)
    expect(onEdit).toHaveBeenCalledWith(task)
    expect(onDelete).toHaveBeenCalledWith(task.id)
  })
})
