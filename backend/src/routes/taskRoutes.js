import { Router } from 'express';

import { atualizarTask, buscarTask, criarTask, listarTasks, removerTask } from "../controllers/taskController.js"

import validar from '../middlewares/validar.js';

import { taskListQuerySchema, taskSchema, atualizarTaskSchema } from "../schemas/taskSchema.js"

const router = Router();

router.get('/', validar(taskListQuerySchema, 'query'), listarTasks);
router.get('/:id', buscarTask);
router.post('/', validar(taskSchema), criarTask);
router.put('/:id', validar(atualizarTaskSchema), atualizarTask);
router.delete('/:id', removerTask);

export default router;