import express from "express"
import { mostrarChatPrivado, obtenerMensajesNuevos, enviarMensaje, marcarEstado } from "../controllers/chatController.js"

const router = express.Router()

router.get("/:id_interes", mostrarChatPrivado)

router.get("/:id_interes/mensajes", obtenerMensajesNuevos)

router.post("/enviarMensaje/:id_chat", enviarMensaje)

router.post("/marcarEstadoInteres/:estadoAcuerdo/:id_interes", marcarEstado)

export default router