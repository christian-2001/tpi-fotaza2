import { Publicacion } from "../models/Publicacion.js"
import { Usuario } from "../models/Usuario.js"
import { Etiqueta } from "../models/Etiqueta.js"
import { Imagen } from "../models/Imagen.js"
import { Interes } from "../models/Interes.js"
import { Publicacion_Etiqueta } from "../models/Publicacion_Etiqueta.js"
import { Op, Sequelize } from "sequelize"
import { Imagen_Etiqueta } from "../models/Imagen_Etiqueta.js"
import { Comentario } from "../models/Comentario.js"
import { Valorizacion } from "../models/Valorizacion.js"
import { getImagenUrl } from "../utils/cloudinaryHelper.js"
import { Motivo } from "../models/Motivo.js"
import { DenunciaComentario } from "../models/DenunciaComentario.js"
import { DenunciaPublicacion } from "../models/DenunciaPublicacion.js"
import { Notificacion } from "../models/Notificacion.js"

export async function mostrarPost(req, res) {
    const id = req.params.id_post
    let img = Number(req.params.img_index)
    let usuarioSesion = req.user
    let nombreUsuario = "" 
    let estadoInteres = ""
    let esAutor = ""

    const current_url = req.originalUrl
    let img_tags
    try {
        let imgs = await Imagen.findAll({

            order: [['id_img', 'ASC']],

            include: [
                { model: Publicacion, required: true, where: { id_post: id } },
                { model: Valorizacion }
            ]
        })

        const imgsMod = imgs.map(img => ({
            ...img.dataValues,
            img_path_copyright: getImagenUrl(img)
        }))

        const idImg = imgsMod[img].id_img

        const post_user = await Publicacion.findOne({
            where: {
                id_post: id
            },

            include: [
                { model: Usuario, required: true, attributes: ["id_usuario"] },
                { model: DenunciaPublicacion, as: "DenunciaPublicación" }
            ]
        })

        const img_coments = await Comentario.findAll({

            order: [["fh_comentario", "ASC"]],

            include: [
                { model: Imagen, required: true, where: { id_img: imgsMod[img].id_img } },
                { model: Usuario, required: true }
            ]
        })

        const tags = await Imagen_Etiqueta.findAll({
            where: {
                id_img: {
                    [Op.eq]: imgsMod[img].id_img
                }
            }
        })
        
        if(tags.length > 0){
            img_tags = await Etiqueta.findAll({
                where: {
                    '$Etiqueta.id_etiqueta$': {
                        [Op.eq]: tags[0].id_etiqueta
                    }
                },
                attributes: ["nom_etiqueta"]
            })
        } else {
            img_tags = "Sin etiquetas"
        }

        const cant = await Valorizacion.count({
            where: {
                id_img: imgsMod[img].id_img
            }
        })

        let prom = await Valorizacion.findAll({

            where: {
                id_img: imgsMod[img].id_img
            },

            attributes: [
                [Sequelize.fn("AVG", Sequelize.col("puntaje")), "promedio"]
            ]
        })

        const prom_valorizacion = Number(prom[0].dataValues.promedio)

        let miValorizacion

        if (usuarioSesion) {
        
            esAutor = usuarioSesion.id_usuario === imgsMod[0].Publicacion.id_usuario

            nombreUsuario = usuarioSesion.nombre_usuario

            miValorizacion = await Valorizacion.findOne({
                where: {
                    id_img: imgsMod[img].id_img,
                    id_usuario: usuarioSesion.id_usuario
                }
            })

            estadoInteres = await Interes.findOne({
                where: {
                    [Op.and]: [
                        { id_img: idImg },
                        { id_interesado: usuarioSesion.id_usuario }
                    ]
                },

                attributes: ["estado", "estado_acuerdo"]
            })
        }
        
        let motivos = await Motivo.findAll({
            attributes: ["nombre"]
        })

        const usuario_en_sesion = usuarioSesion ? true : false

        let arr_motivos = motivos.map(m => m.nombre)

        if (img > 0 && img < (imgsMod.length - 1)) {
            const img_prev = img - 1
            const img_next = img + 1

            res.render("./post/postView", {
                esAutor,
                nombreUsuario,
                usuario_en_sesion, 
                postImages: imgsMod,
                post_id: id,
                id_post_user: post_user.id_usuario,
                post_user,
                prev: img_prev,
                next: img_next,
                idImg,
                imgIndex: img,
                img_index_aux: img,
                cant_valorizaciones: cant,
                prom_valorizacion,
                miValorizacion: miValorizacion ? miValorizacion.puntaje : 0,
                img_tags,
                estadoInteres,
                comments: img_coments,
                current_url,
                arr_motivos
            })
        } else {
            res.render("./post/postView", {
                esAutor,
                nombreUsuario,
                usuario_en_sesion,
                postImages: imgsMod,
                post_id: id,
                id_post_user: post_user.id_usuario,
                post_user,
                idImg,
                imgIndex: img,
                img_index_aux: img,
                cant_valorizaciones: cant,
                prom_valorizacion,
                miValorizacion: miValorizacion ? miValorizacion.puntaje : 0,
                img_tags,
                estadoInteres,
                comments: img_coments,
                current_url,
                arr_motivos
            })
        }
    } catch (error) {
        res.status(400).send(`Ocurrió un error ${error}`)
    }
}

export async function actualizarImgPost(req, res) {

    const id = req.params.id_post
    let img = parseInt(req.params.img_index)
    const id_usuario = req.user.id_usuario
    let valorizacionNotificacion
    let _textoNotificacion

    try {

        const usuarioSesion = await Usuario.findOne({
            where: {
                id_usuario: id_usuario
            },

            attributes: ["id_usuario", "nombre_usuario"]
        })

        const imgs = await Imagen.findAll({
            include: [
                { model: Publicacion, required: true, where: { id_post: id } },
                { model: Valorizacion }
            ]
        })

        if (Object.hasOwn(req.body, "valorizacion")) {

            const puntajeValorizacion = req.body.valorizacion.puntaje

            const valorizacionQuery = await Valorizacion.findOne({
                where: {
                    id_img: req.body.valorizacion.id_img,
                    id_usuario: id_usuario,
                }
            })

            if (!valorizacionQuery) {

                const nuevaValorizacion = await Valorizacion.create({
                    id_img: req.body.valorizacion.id_img,
                    id_usuario: id_usuario,
                    puntaje: puntajeValorizacion
                })

                _textoNotificacion = `El usuario ${usuarioSesion.nombre_usuario} calificó la siguiente imagen con ${puntajeValorizacion} estrellas`

                valorizacionNotificacion = await Notificacion.create({
                    tipo_evento: "valorizacion",
                    id_usuario_creador: id_usuario,
                    id_usuario_destinatario: imgs[0].Publicacion.id_usuario,
                    texto_notificacion: _textoNotificacion,
                    id_img_evento: req.body.valorizacion.id_img,
                    id_valorizacion_notificacion: nuevaValorizacion.id
                })

            } else if (valorizacionQuery) {

                const updateValorizacion = await Valorizacion.update(
                    { puntaje: puntajeValorizacion },
                    {
                        where: {
                            id_img: req.body.valorizacion.id_img,
                            id_usuario: id_usuario
                        }
                    }
                )

                _textoNotificacion = `El usuario ${usuarioSesion.nombre_usuario} cambió su calificación en la siguiente imagen a ${puntajeValorizacion} estrellas`

                valorizacionNotificacion = await Notificacion.create({
                    tipo_evento: "valorizacion",
                    id_usuario_creador: id_usuario,
                    id_usuario_destinatario: imgs[0].Publicacion.id_usuario,
                    texto_notificacion: _textoNotificacion,
                    id_img_evento: imgs[img].id_img,
                    id_valorizacion_notificacion: req.body.valorizacion.id_img
                })

            }

            const cant = await Valorizacion.count({
                where: { id_img: req.body.valorizacion.id_img }
            })

            const prom = await Valorizacion.findAll({
                where: { id_img: req.body.valorizacion.id_img },
                attributes: [
                    [Sequelize.fn("AVG", Sequelize.col("puntaje")), "promedio"]
                ]
            })

            const prom_aux = Number(prom[0].dataValues.promedio)

            res.json({ cantValorizaciones: cant, prom_valorizacion: prom_aux })

        //Si lo que viene en el cuerpo del request es un comentario, 
        } else if (Object.hasOwn(req.body, "comentario")) {

            //Guardado del nuevo comentario proveniente del fetch en frontend y nombre del usuario en sesion

            const comentario_fetch = req.body.comentario.texto
            const nombreUsuario_session = req.user.nombre_usuario

            //Creacion y almacenamiento del nuevo comentario en la bd
            
            const nuevo_comentario = await Comentario.create({
                texto: comentario_fetch,
                id_img: req.body.comentario.id_img,
                id_usuario: id_usuario
            })

            _textoNotificacion = `El usuario ${usuarioSesion.nombre_usuario} dejó su comentario en la siguiente imagen`

            //Creacion de la notificación cuando alguien comenta en una imagen de una publicación
            const msjNotificacion = await Notificacion.create({
                tipo_evento: "comentario_img",
                id_usuario_creador: id_usuario,
                id_usuario_destinatario: imgs[0].Publicacion.id_usuario,
                texto_notificacion: _textoNotificacion,
                id_img_evento: imgs[img].id_img,
                id_comentario_notificacion: nuevo_comentario.id_comentario
            })

            //Envio de datos con res.json que contiene el nuevo comentario y el nombre del usuario en sesion quien lo comentó
            res.json({ 
                comment_text: nuevo_comentario.texto, 
                nombre_usuario: nombreUsuario_session,
                idComentario: nuevo_comentario.id_comentario,
                idUsuarioComentario: nuevo_comentario.id_usuario 
            })
        }
    } catch (error) {
        res.status(400).send(`Error al valorizar una imagen o crear y enviar un mensaje a la imagen de la publicacion ${error}`)
    }
}

export async function verificarComentarioDenunciado(req, res){
    const _idComentario = parseInt(req.params.id_comentario)
    const _idPost = parseInt(req.params.id_post)
    const _idDenunciante = parseInt(req.user.id_usuario)

    const result = await DenunciaComentario.findOne({
        where: {
            id_comentario: _idComentario,
            id_denunciante: _idDenunciante
        }
    })

    const userPost = await Publicacion.findOne({
        where: {
            id_post: _idPost
        }
    })

    if(userPost.id_usuario === _idDenunciante) return res.json({ msj_confirmacion: 'El autor no puede denunciar' })
    return res.json({ msj_confirmacion: !result ? 'No existe denuncia hacia el comentario por parte del usuario' : 'Ya denunciaste este comentario' })
/*
    if (!result) {
        msj_confirmacion = 'NO EXISTE DENUNCIA HACIA EL COMENTARIO POR PARTE DEL USUARIO'
    } else {
        msj_confirmacion = 'YA DENUNCIASTE ESTE COMENTARIO'
    }

    res.json({ msj_confirmacion })
*/
}

export async function denunciarComentario(req, res){
    
    const { motivo, descripción } = req.body.data
    let { _id_comentario } = req.body.data
    _id_comentario = parseInt(_id_comentario)

    try {

        const _motivo = await Motivo.findOne({
            where: {
                nombre: motivo
            },

            attributes: ['id_motivo']
        })

        const denuncia = await DenunciaComentario.create({
            id_comentario: _id_comentario,
            id_denunciante: req.user.id_usuario,
            id_motivo: _motivo.id_motivo,
            descripcion: descripción
        })

        res.json({ msj_denunciaExitosa: 'Se ha realizado la denuncia al comentario exitosamente'})
    } catch (error) {
        res.status(400).send(`Error al denunciar publicación ${error}`)
    }
}

export async function cerrarComentarios(req, res) {

    try {
        const id_post = req.params.id_post
        const id_imgPost = Number(req.params.id_img)

        const imgPost = await Imagen.findAll({
            where: { id_post: id_post },
            order: [['id_img', 'ASC']]
        })

        try {
            const imgPost_comentarios = await Imagen.update(
                { comentarios_cerrados: true },
                {
                    where: {
                        id_img: imgPost[id_imgPost].id_img
                    }
                }
            )

            res.redirect(`/post/${id_post}/${id_imgPost}`)
        } catch (error) {
            res.status(400).send(`Error al cerrar comentarios ${error}`)
        }
    } catch (error) {
        res.status(400).send(`Error al obtener imagen ${error}`)
    }
}

/*else { //ESTO NO SE TENDRÁ EN CUENTA PARA LA ENTREGA DEL TPI
                    try {
                        await Valorizacion.update(
                            { puntaje: req.body.valorizacion.puntaje },

                            {
                                where: {
                                    [Op.and]: [
                                        {
                                            id_img: valorizacionQuery.id_img
                                        },
                                        {
                                            id_usuario: valorizacionQuery.id_usuario
                                        }
                                    ]
                                }
                            }
                        )

                        imgs[img].Valorizacions.forEach(i => {
                            prom_valorizacion += i.puntaje
                            cant++
                        })

                        prom_valorizacion = parseInt(prom_valorizacion / cant)

                        res.json({ prom_valorizacion: prom_valorizacion })
                    } catch (error) {
                        res.status(400).send(`Error en actualizar la valorizacion ${error}`)
                    }
                }*/