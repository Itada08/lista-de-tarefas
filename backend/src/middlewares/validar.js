export default function validar(schema, campo = 'body') {
    return (req, res, next) => {
        const resultado = schema.safeParse(req[campo]);
        if (!resultado.success) {
            return next(Object.assign(new Error('Os dados enviados são inválidos'), {
                status: 400,
                type: 'validation_error',
                details: resultado.error.issues.map((issue) => ({
                    campo: issue.path.join('.') || campo,
                    mensagem: issue.message,
                })),
            }));
        }

        if (campo === 'query') {
            res.locals.validatedQuery = resultado.data;
        } else {
            req[campo] = resultado.data;
        }
        next();
    };
}