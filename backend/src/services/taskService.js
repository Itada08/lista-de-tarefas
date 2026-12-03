import prisma from "../lib/prisma.js"

function tarefaNaoEncontrada() {
  return Object.assign(new Error("Tarefa não encontrada"), {
    status: 404,
    type: "not_found",
  })
}

export async function listarTasks({ page, limit, sort, q, status }) {
  const where = { deletedAt: null }

  if (status === "concluidas") where.concluida = true
  if (status === "pendentes") where.concluida = false
  if (q) {
    where.OR = [
      { titulo: { contains: q, mode: "insensitive" } },
      { descricao: { contains: q, mode: "insensitive" } },
    ]
  }

  const sortField = sort?.startsWith("-") ? sort.slice(1) : sort
  const orderBy = sortField
    ? { [sortField]: sort.startsWith("-") ? "desc" : "asc" }
    : undefined
  const skip = (page - 1) * limit

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({ where, skip, take: limit, orderBy }),
    prisma.task.count({ where }),
  ])

  return { tasks, total }
}

export async function buscarTask(id) {
  const task = await prisma.task.findFirst({
    where: { id, deletedAt: null },
  })

  if (!task) throw tarefaNaoEncontrada()
  return task
}

export async function criarNovaTask(dados) {
  return prisma.task.create({ data: { ...dados, deletedAt: null } })
}

export async function atualizarTask(id, dados) {
  const resultado = await prisma.task.updateMany({
    where: { id, deletedAt: null },
    data: dados,
  })

  if (resultado.count === 0) throw tarefaNaoEncontrada()
  return buscarTask(id)
}

export async function removerTask(id) {
  const resultado = await prisma.task.updateMany({
    where: { id, deletedAt: null },
    data: { deletedAt: new Date() },
  })

  if (resultado.count === 0) throw tarefaNaoEncontrada()
}