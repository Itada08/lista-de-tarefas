import * as taskService from "../services/taskService.js"
import { toTaskDTO } from "../models/taskModel.js"

function validarId(id) {
    if (!/^[a-f\d]{24}$/i.test(id)) {
        throw Object.assign(new Error("O id deve conter 24 caracteres hexadecimais"), {
            status: 400,
            type: "invalid_id",
        })
    }
}

export async function listarTasks(req, res, next) {
    try {
        const query = res.locals.validatedQuery;
        const { tasks, total } = await taskService.listarTasks(query);
        res.status(200).json({
            data: tasks.map(toTaskDTO),
            meta: {
                total,
                page: query.page,
                limit: query.limit,
                totalPages: Math.ceil(total / query.limit),
            },
        });
    } catch (erro) {
        next(erro);
    }
}

export async function buscarTask(req, res, next) {
    try {
        validarId(req.params.id);
        const task = await taskService.buscarTask(req.params.id);
        res.status(200).json(toTaskDTO(task));
    } catch (erro) {
        next(erro);
    }
}

export async function criarTask(req, res, next) {
    try {
        const task = await taskService.criarNovaTask(req.body);
        res.status(201).json(toTaskDTO(task));
    } catch (erro) {
        next(erro);
    }
}

export async function atualizarTask(req, res, next) {
    try {
        validarId(req.params.id);
        const task = await taskService.atualizarTask(req.params.id, req.body);
        res.status(200).json(toTaskDTO(task));
    } catch (erro) {
        next(erro);
    }
}

export async function removerTask(req, res, next) {
    try {
        validarId(req.params.id);
        await taskService.removerTask(req.params.id);
        res.status(204).send();
    } catch (erro) {
        next(erro);
    }
}

