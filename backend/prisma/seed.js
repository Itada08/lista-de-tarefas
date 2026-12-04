import prisma from "../src/lib/prisma.js"

const seedTasks = [
  {
    id: "660000000000000000000001",
    titulo: "Planejar a semana",
    descricao: "Organizar compromissos e prioridades da semana.",
    concluida: true,
  },
  {
    id: "660000000000000000000002",
    titulo: "Entregar o trabalho de história",
    descricao: "Revisar as fontes e enviar o arquivo para a turma.",
    concluida: false,
  },
  {
    id: "660000000000000000000003",
    titulo: "Pagar a conta de internet",
    descricao: "Conferir o vencimento e guardar o comprovante.",
    concluida: true,
  },
  {
    id: "660000000000000000000004",
    titulo: "Estudar para a prova de matemática",
    descricao: "Resolver exercícios de funções e revisar as anotações.",
    concluida: false,
  },
  {
    id: "660000000000000000000005",
    titulo: "Marcar consulta no dentista",
    descricao: "Verificar horários disponíveis para a próxima semana.",
    concluida: false,
  },
  {
    id: "660000000000000000000006",
    titulo: "Fazer compras do mercado",
    descricao: "Comprar frutas, leite, arroz e itens de limpeza.",
    concluida: true,
  },
  {
    id: "660000000000000000000007",
    titulo: "Enviar relatório do projeto",
    descricao: "Revisar os dados e compartilhar a versão final.",
    concluida: false,
  },
  {
    id: "660000000000000000000008",
    titulo: "Organizar a mesa de estudos",
    descricao: "Separar materiais e guardar os livros usados.",
    concluida: true,
  },
  {
    id: "660000000000000000000009",
    titulo: "Renovar o passe de transporte",
    descricao: "Verificar saldo e recarregar o cartão para o mês.",
    concluida: false,
  },
  {
    id: "660000000000000000000010",
    titulo: "Preparar apresentação de biologia",
    descricao: "Montar os slides sobre ecossistemas e revisar com o grupo.",
    concluida: false,
  },
]

try {
  for (const { id, ...task } of seedTasks) {
    await prisma.task.upsert({
      where: { id },
      create: { id, ...task, deletedAt: null },
      update: { ...task, deletedAt: null },
    })
  }
} finally {
  await prisma.$disconnect()
}
