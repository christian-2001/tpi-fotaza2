import express from "express"
import { registroIndex, validarRegistroPerfil, validarRegistroUsuario} from "../controllers/registrerController.js"

const router = express.Router()

router.get("/crearPerfil", registroIndex)

router.post("/crearPerfil", validarRegistroPerfil)

//router.post("/crearUsuario", validarRegistroUsuario)

export default router