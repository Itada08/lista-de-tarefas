import "dotenv/config"
import express from "express"
import cors from "cors"
import { logger } from "./middlewares/logger.js"
import router from "./routes/taskRoutes.js"
import errorHandler from "./middlewares/errorHandler.js"

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }))
app.use(logger, express.json())

app.use("/api/v1/tasks", router)

app.use((req, res, next) => {
    next(Object.assign(new Error("Rota não encontrada"), {
        status: 404,
        type: "not_found",
    }))
})

app.use(errorHandler)

export default app