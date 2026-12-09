import express from "express"

import { postIndex, subirPost, editarPost, guardarCambiosPost } from "../controllers/postControllers.js"

const router = express.Router() 

router.get("/", postIndex)

router.post("/", subirPost)

router.get("/:id_post", editarPost)

router.post("/:id_post", guardarCambiosPost)

export default router 