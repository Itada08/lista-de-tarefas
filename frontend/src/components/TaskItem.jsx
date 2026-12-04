// Cartão de uma tarefa. A edição agora acontece no formulário do topo (RF03):
// o botão "Editar" só avisa o App qual tarefa será editada.
export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <li className="item">
      <div className={task.concluida ? 'text done' : 'text'}>
        <strong>{task.titulo}</strong>
        {task.descricao && <p>{task.descricao}</p>}
      </div>
      <div className="actions">
        <button onClick={() => onToggle(task)}>
          {task.concluida ? 'Reabrir' : 'Concluir'}
        </button>
        <button onClick={() => onEdit(task)}>Editar</button>
        <button className="danger" onClick={() => onDelete(task.id)}>Excluir</button>
      </div>
    </li>
  )
}
