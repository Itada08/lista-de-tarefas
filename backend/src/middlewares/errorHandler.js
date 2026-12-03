export default function errorHandler(err, req, res, next) {
    const status = err.status >= 400 && err.status < 600 ? err.status : 500
    const type = status === 500
        ? "internal_error"
        : err.type === "invalid_id"
            ? "invalid_id"
            : err.type === "not_found" || status === 404
                ? "not_found"
                : "validation_error"
    const message = status === 500
        ? "Erro interno do servidor"
        : err.type === "entity.parse.failed"
            ? "O corpo da requisição deve ser um JSON válido"
            : err.message

    if (status === 500) console.error(err)

    const response = { type, message }
    if (status !== 500 && Array.isArray(err.details)) response.details = err.details

    res.status(status).json(response)
}