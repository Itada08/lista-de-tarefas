import { z } from 'zod';

export const taskSchema = z.object({
    titulo: z.string().trim().min(1, 'Título é obrigatório'),
    descricao: z.string().optional(),
}).strict();

export const atualizarTaskSchema = z.object({
    titulo: z.string().trim().min(1, 'Título não pode ser vazio').optional(),
    descricao: z.string().optional(),
    concluida: z.boolean().optional(),
}).strict();

export const taskListQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sort: z.string().regex(/^-?(titulo|criadaEm|concluida)$/).optional(),
    q: z.string().trim().optional(),
    status: z.enum(['pendentes', 'concluidas']).optional(),
}).strict();