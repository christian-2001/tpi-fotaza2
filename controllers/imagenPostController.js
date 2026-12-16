import { Publicacion } from "../models/Publicacion.js"
import { Usuario } from "../models/Usuario.js"
import { Etiqueta } from "../models/Etiqueta.js"
import { Imagen } from "../models/Imagen.js"
import { Publicacion_Etiqueta } from "../models/Publicacion_Etiqueta.js"
import { Op, Sequelize } from "sequelize"
import sequelize from "../db/config.js"
import { Imagen_Etiqueta } from "../models/Imagen_Etiqueta.js"
import { Comentario } from "../models/Comentario.js"
import { Valorizacion } from "../models/Valorizacion.js"
import { Interes } from "../models/Interes.js"
import { getImagenUrl } from "../utils/cloudinaryHelper.js"
import { Motivo } from "../models/Motivo.js"
import { DenunciaComentario } from "../models/DenunciaComentario.js"
import { Notificacion } from "../models/Notificacion.js"
import { Chat } from "../models/Chat.js"

export async function marcarInteres(req, res){
    const idImg  = parseInt(req.params.id_img)
    const _idUsuario = req.user.id_usuario
    let msj_confirmacion = ""
    let _textoNotificacion
    let interesNotificacion

    try{ 

        await sequelize.transaction(async t => {

            const usuarioSesion = await Usuario.findOne({
                where: {
                    id_usuario: _idUsuario
                },

                attributes: ["id_usuario", "nombre_usuario"],

                transaction: t 
            })

            let id_usuario_post = await Imagen.findOne({
                where: {
                    id_img: idImg           
                },
                
                include: [
                    { model: Publicacion, required: true, attributes: ["id_post", "id_usuario"] }
                ],

                transaction: t 
            })        

            id_usuario_post = id_usuario_post.Publicacion.id_usuario

            const interesHallado = await Interes.findOne({
                where: {
                    [Op.and]: [
                        { id_img: idImg },
                        { id_interesado: _idUsuario }
                    ]
                },

                transaction: t
            })

            if(!interesHallado){

                const nuevoInteres = await Interes.create(
                    {  
                        id_img: idImg,
                        id_interesado: _idUsuario,
                        id_autor: id_usuario_post
                    },

                    { transaction: t }
                )

                const nuevoChat = await Chat.create(
                    {  
                        id_interes: nuevoInteres.id_interes
                    },

                    { transaction: t }
                )

                _textoNotificacion = `El usuario ${usuarioSesion.nombre_usuario} marcó su interés en la siguiente imagen`

                interesNotificacion = await Notificacion.create(
                    {
                        tipo_evento: "me_interesa",
                        id_usuario_creador: _idUsuario,
                        id_usuario_destinatario: id_usuario_post,
                        texto_notificacion: _textoNotificacion,
                        id_img_evento: idImg
                    },

                    { transaction: t  }
                )
                
                if(nuevoInteres && nuevoChat && interesNotificacion) msj_confirmacion = "Marcaste tu interes en la imagen, se lo notificaremos al autor" 

            } else {
                if(interesHallado.estado === "finalizado" && interesHallado.estado_acuerdo === "pendiente"){

                    interesHallado.estado = "activo"
                    const estadoInteresActivo = await interesHallado.save(
                        { transaction: t }
                    )

                    _textoNotificacion = `El usuario ${usuarioSesion.nombre_usuario} marcó su interés en la siguiente imagen`

                    const interesNotificacion2 = await Notificacion.create(
                        {
                            tipo_evento: "me_interesa",
                            id_usuario_creador: _idUsuario,
                            id_usuario_destinatario: id_usuario_post,
                            texto_notificacion: _textoNotificacion,
                            id_img_evento: idImg
                        },

                        { transaction: t  }
                    )
  
                    if(estadoInteresActivo && interesNotificacion2) msj_confirmacion = "Marcaste tu interes en la imagen, se lo notificaremos al autor"
                    
                } else if (interesHallado.estado === "activo" && interesHallado.estado_acuerdo === "pendiente" ){
                    
                    interesHallado.estado = "finalizado"
                    const estadoInteresInactivo = await interesHallado.save(
                        { transaction: t }
                    )

                    _textoNotificacion = `El usuario ${usuarioSesion.nombre_usuario} ha retirado su interés en la siguiente imagen`

                    const interesNotificacion3 = await Notificacion.create(
                        {
                            tipo_evento: "me_interesa",
                            id_usuario_creador: _idUsuario,
                            id_usuario_destinatario: id_usuario_post,
                            texto_notificacion: _textoNotificacion,
                            id_img_evento: idImg
                        },

                        { transaction: t  }
                    )

                    if(estadoInteresInactivo && interesNotificacion3) msj_confirmacion = "Retiraste tu interes en la imagen"
                } 
            }
        })

        res.status(200).json({ msj_confirmacion })
    } catch (error) {
        res.status(400).send(`Error al marcar interes en la imagen ${error}`)
    }
}