import express from "express"

import { postIndex, subirPost, editarPost, guardarCambiosPost, borrarPost } from "../controllers/postControllers.js"

const router = express.Router() 

router.get("/", postIndex)

router.post("/", subirPost)

//Rutas para la edición de una publicación
router.get("/editarPost/:id_post", editarPost)

router.post("/editarPost/:id_post", guardarCambiosPost)

//Ruta para la eliminación de una publicación
router.post("/borrarPost/:id_post", borrarPost)

export default router 