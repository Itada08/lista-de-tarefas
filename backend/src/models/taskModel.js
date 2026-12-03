export function toTaskDTO(task) {
  return {
    id: task.id,
    titulo: task.titulo,
    descricao: task.descricao,
    concluida: task.concluida,
    criadaEm: task.criadaEm,
  }
}