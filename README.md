# Lista de Tarefas

Aplicação web para organizar compromissos e atividades do dia a dia.

## Participantes

- Francisco Sãovesso Faria Itada
- Gabriel Hidemi Ginel Fujibayashi

## Tema do projeto

Aplicação web de Lista de Tarefas, onde o usuário organiza seus compromissos do dia a dia.

## Resumo do problema

Muitas pessoas esquecem compromissos e atividades porque não têm um lugar simples para organizá-los. Esta aplicação resolve isso permitindo cadastrar, acompanhar e concluir tarefas em um só lugar.

## Requisitos Funcionais

- RF01 – O sistema deve permitir criar uma nova tarefa com título e descrição.
- RF02 – O sistema deve permitir listar todas as tarefas cadastradas.
- RF03 – O sistema deve permitir editar o título e a descrição de uma tarefa.
- RF04 – O sistema deve permitir marcar uma tarefa como concluída ou pendente.
- RF05 – O sistema deve permitir excluir uma tarefa.
- RF06 – O sistema deve permitir filtrar as tarefas por status (todas, pendentes e concluídas).

## Requisitos Não Funcionais

- RNF01 – A interface deve ser simples e fácil de usar, mesmo para quem usa pela primeira vez.
- RNF02 – O sistema deve funcionar nos principais navegadores (Chrome, Firefox e Edge).
- RNF03 – O layout deve se adaptar a computadores e celulares (responsivo).
- RNF04 – As operações (criar, editar, excluir) devem responder em até 2 segundos.
- RNF05 – Os dados das tarefas devem ser salvos e não podem ser perdidos ao fechar a página.
- RNF06 – O código deve ser organizado e versionado no GitHub.

## Setup do backend

Requisitos: Node.js 18.18 ou superior, npm e um banco MongoDB Atlas acessível.

```sh
cd backend
npm install
cp .env.example .env
npx prisma db push
npx prisma generate
npm run seed
npm start
```

No Windows PowerShell, use `Copy-Item .env.example .env` no lugar de `cp`. Preencha `DATABASE_URL` no `.env` antes de executar os comandos Prisma. O arquivo `.env` é local e não deve ser commitado. A API escuta na porta `3000` por padrão; `PORT` e `CORS_ORIGIN` podem ser configurados no ambiente.

## Contrato da API

Base URL: `http://localhost:3000/api/v1`
Recurso: `/tasks`

| Verbo | Rota | Corpo | Resposta | Erros |
|---|---|---|---|---|
| GET | `/tasks` | — | `200 { data: Task[], meta: { total, page, limit, totalPages } }` | 400 query inválida |
| GET | `/tasks/:id` | — | `200 Task` | 400 ID inválido; 404 não encontrado |
| POST | `/tasks` | `{ "titulo": "...", "descricao": "..." }` | 201 `Task` | 400 validação |
| PUT | `/tasks/:id` | Campos parciais: `titulo`, `descricao`, `concluida` | 200 `Task` | 400 ID/corpo inválido; 404 não encontrado |
| DELETE | `/tasks/:id` | — | 204 sem corpo | 400 ID inválido; 404 não encontrado |

O DTO `Task` contém somente `id` (string ObjectId hexadecimal de 24 caracteres), `titulo`, `descricao`, `concluida` e `criadaEm` (data/hora ISO 8601). `titulo` é obrigatório na criação; `descricao` é opcional; `concluida` inicia como `false`. O PUT é parcial e não aceita alteração de `id` ou `criadaEm`. DELETE é soft delete: a tarefa deixa de aparecer nas leituras, mas permanece no MongoDB com `deletedAt`.

### Parâmetros de listagem

Todos são opcionais:

- `page`: página começando em 1; padrão `1`.
- `limit`: itens por página, entre 1 e 100; padrão `10`.
- `sort`: campo `titulo`, `criadaEm` ou `concluida`; prefixe com `-` para ordem decrescente (por exemplo, `-criadaEm`).
- `q`: busca case-insensitive em título e descrição.
- `status`: `pendentes` ou `concluidas`; omitido lista ambos.

`meta.total` conta os itens depois de aplicar status, busca e soft delete, antes de limitar a página.

### Exemplos

Listar tarefas pendentes, ordenadas das mais recentes, em páginas de 2:

```sh
curl -i "http://localhost:3000/api/v1/tasks?page=1&limit=2&sort=-criadaEm&status=pendentes"
```

Resposta de exemplo:

```json
{
  "data": [
    {
      "id": "660000000000000000000002",
      "titulo": "Entregar o trabalho de história",
      "descricao": "Revisar as fontes e enviar o arquivo para a turma.",
      "concluida": false,
      "criadaEm": "2026-12-01T10:00:00.000Z"
    }
  ],
  "meta": { "total": 1, "page": 1, "limit": 2, "totalPages": 1 }
}
```

Criar uma tarefa:

```sh
curl -i -X POST "http://localhost:3000/api/v1/tasks" \
  -H "Content-Type: application/json" \
  --data '{"titulo":"Revisar anotações","descricao":"Estudar para a avaliação de sexta-feira."}'
```

Resposta de exemplo: `201 Created`

```json
{
  "id": "674a1b2c3d4e5f6071829301",
  "titulo": "Revisar anotações",
  "descricao": "Estudar para a avaliação de sexta-feira.",
  "concluida": false,
  "criadaEm": "2026-12-02T12:30:00.000Z"
}
```

### Formato de erro

Todos os erros são JSON no formato `{ "type": "...", "message": "...", "details": [...] }`; `details` aparece quando há problemas de validação.

Exemplo de 400:

```json
{
  "type": "validation_error",
  "message": "Os dados enviados são inválidos",
  "details": [{ "campo": "titulo", "mensagem": "Título é obrigatório" }]
}
```

Exemplo de 404:

```json
{ "type": "not_found", "message": "Tarefa não encontrada" }
```

Erros internos usam `type: "internal_error"` e mensagem genérica, sem stack ou detalhe interno. IDs fora do formato esperado retornam 400 com `type: "invalid_id"`.

## Seed

`npm run seed` cria ou atualiza 10 tarefas de exemplo, misturando concluídas e pendentes. O seed usa IDs fixos e `upsert`, então pode ser executado novamente sem duplicar nem apagar outras tarefas. Uma tarefa que corresponda a um ID do seed tem seus dados restaurados, inclusive o estado ativo. Configure `DATABASE_URL` e conectividade Atlas antes de rodar.

## Acesso ao Atlas para o professor

O banco de correção usa MongoDB Atlas (`lista-de-tarefas`). Crie um usuário de banco **dedicado ao professor**, com a função `readWrite` somente neste banco, e peça ao professor o IP público para liberá-lo em **Network Access**. Preencha os placeholders abaixo com os dados dessa conta; não use credenciais da aplicação nem compartilhe a senha em repositório público.

```text
Usuário: <PREENCHER-usuario-do-professor>
Senha:   <PREENCHER-senha-do-professor>
String de conexão:
mongodb+srv://<PREENCHER-usuario-do-professor>:<PREENCHER-senha-do-professor>@<PREENCHER-cluster>/lista-de-tarefas?retryWrites=true&w=majority
```

Depois de preencher, use a string em `DATABASE_URL` no `backend/.env` (o `.env` nunca é commitado). Confirme com o professor que a conta tem acesso somente ao banco do projeto e remova o acesso após a correção.

## Consumo pelo front (PTAC4)

- Use `http://localhost:3000/api/v1` como `BASE_URL`, ou configure o proxy do Vite para encaminhar chamadas a `/api/v1` ao backend.
- As rotas do recurso são `/tasks` e `/tasks/:id`.
- Cada tarefa usa os campos `id` (string), `titulo`, `descricao`, `concluida` e `criadaEm`.
- A listagem retorna um envelope: leia `data` para as tarefas e `meta` para total/página/limite.
- Em erros, leia a propriedade `message` do JSON `{ type, message, details? }`.
- Configure `CORS_ORIGIN=http://localhost:5173` no backend para permitir chamadas do Vite. CORS não substitui autenticação nem libera acesso ao banco.

## Frontend (PTAC4)

**Tema:** Lista de Tarefas — o app gerencia tarefas do dia a dia e usa o recurso `/tasks` da API acima (**Opção A**: API Express própria, na pasta `backend/` deste repositório).

### Campos e rotas usados

| Campo | Tipo | Observação |
|---|---|---|
| `id` | string (ObjectId, 24 hex) | usado na URL do PUT/DELETE |
| `titulo` | string | obrigatório |
| `descricao` | string | opcional |
| `concluida` | boolean | alternada pelo botão Concluir/Reabrir |
| `criadaEm` | string ISO 8601 | usada na ordenação `-criadaEm` |

Rotas consumidas: `GET /tasks?page&limit&sort&status`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id`.

### Como rodar o front

Com o backend rodando na porta 3000:

```sh
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. Por padrão o front chama `/api/v1`, que o proxy do Vite repassa ao backend. Para chamar a API direto (testando o CORS no navegador), crie `frontend/.env.local` com `VITE_API_URL=http://localhost:3000/api/v1`.

### Como rodar os testes

```sh
cd frontend
npm test
```

São testes de funções puras (`src/utils/tarefas.test.js`, incluindo `toThrow`) e de componentes com React Testing Library (`TaskForm.test.jsx` e `TaskItem.test.jsx`), nenhum depende de rede.

### Funcionalidades

- **Listar:** `GET` com `useEffect`, `AbortController`, estados de carregando, erro e vazio, e paginação.
- **Cadastrar / Editar:** o mesmo formulário serve para os dois modos; "Editar" preenche o formulário e "Cancelar" volta ao modo cadastrar.
- **Excluir:** `DELETE` e remoção da lista.
- **Buscar:** filtra no cliente (título ou descrição), sem nova requisição, apenas entre as tarefas da página carregada.
- **Validação:** título vazio mostra mensagem no formulário, sem chamar a API.
- **Estado:** após criar, editar ou excluir, a lista é atualizada pelo estado, sem refazer o GET.
- Todo `fetch` fica em `frontend/src/api.js`.

## NoSQL vs SQL

Exemplo real de documento devolvido pela API (`GET /api/v1/tasks`):

```json
{
  "id": "660000000000000000000002",
  "titulo": "Entregar o trabalho de história",
  "descricao": "Revisar as fontes e enviar o arquivo para a turma.",
  "concluida": false,
  "criadaEm": "2026-12-01T10:00:00.000Z"
}
```

No MongoDB, um **documento** é um registro em formato JSON/BSON, como o acima, que pode ter campos diferentes de outro documento. Uma **coleção** é o conjunto de documentos do mesmo tipo (aqui, a coleção `Task`), equivalente a uma tabela no SQL, mas sem esquema rígido de colunas. O banco `lista-de-tarefas` agrupa as coleções.

O identificador do documento é o `_id`, um **ObjectId de 24 caracteres hexadecimais** gerado pelo próprio banco, que embute data de criação e dispensa um contador central. No Prisma, o campo `id` do model é mapeado para o `_id` do MongoDB (`@map("_id") @db.ObjectId`), por isso a API expõe esse valor como `id` na resposta. Já no SQL, e no JSONPlaceholder, o `id` costuma ser um **inteiro sequencial** (1, 2, 3...) gerado por auto incremento da tabela. O ObjectId é uma string e não pode ser adivinhado por contagem, e o `id` numérico é curto e ordenado, mas depende de um contador único.