import { Publicacion } from "../models/Publicacion.js"
import { Usuario } from "../models/Usuario.js"
import { Etiqueta } from "../models/Etiqueta.js"
import { Imagen } from "../models/Imagen.js"
import { Publicacion_Etiqueta } from "../models/Publicacion_Etiqueta.js"
import { Op, Sequelize } from "sequelize"
import { Imagen_Etiqueta } from "../models/Imagen_Etiqueta.js"
import { Comentario } from "../models/Comentario.js"
import { Valorizacion } from "../models/Valorizacion.js"
import { Interes } from "../models/Interes.js"
import { Chat } from "../models/Chat.js"
import { Mensaje } from "../models/Mensaje.js"
import { getImagenUrl } from "../utils/cloudinaryHelper.js"
import { Motivo } from "../models/Motivo.js"
import { DenunciaComentario } from "../models/DenunciaComentario.js"
import { Notificacion } from "../models/Notificacion.js"

export async function mostrarChatPrivado(req, res){

    const _idInteres = req.params.id_interes
    let esAutor = false
    let esInteresado = false
    const _idUsuarioSesion = req.user.id_usuario
    const urlAnterior = `/usuarioPerfil/${_idUsuarioSesion}/interesados`
    

    try {

        const interes = await Interes.findOne({
            where: {
                id_interes: _idInteres
            },

            attributes: ["id_interes", "id_img", "estado", "estado_acuerdo"],

            include: [
                { 
                    model: Imagen, 
                    required: true, 
                    attributes: ["id_img", "nombre_img", "img_path"],
                    include: [
                        { model: Publicacion, required: true, attributes: ["id_post", "titulo"] }
                    ] 
                },

                { model: Usuario, as: "interesado", attributes: ["id_usuario", "nombre_usuario"] },
                { model: Usuario, as: "autor", attributes: ["id_usuario", "nombre_usuario"] }
            ]
        })

        esAutor = (_idUsuarioSesion === interes.autor.id_usuario)

        const chat = await Chat.findOne({
            where: {
                id_interes: _idInteres
            }
        })

        const mensajes = await Mensaje.findAll({
            where: {
                id_chat: chat.id_chat
            },

            include: [
                { model: Usuario, required: true, as: "emisor", attributes: ["id_usuario", "nombre_usuario"] }
            ]
        })

        if (_idUsuarioSesion !== interes.autor.id_usuario && _idUsuarioSesion !== interes.interesado.id_usuario) {
            return res.status(403).render("./chat/accesoProhibido", {
                titulo: "Acceso prohibido",
                mensaje: "No tenés permiso para ver esta conversación."
            });
        } else {
            res.render("./chat/chatPrivado", {
                esAutor,
                interes,
                chat,
                mensajes,
                urlAnterior
            })
        }
        
    } catch (error) {
        console.error("Ocurrió un error al cargar datos:", error)
        res.status(500).json({ mensaje: "Error al cargar los datos" })
    }
}

export async function obtenerMensajesNuevos(req, res){
    const id_ultimo_mensaje = parseInt(req.query.despues) || 0
    const _idInteres = req.params.id_interes
    const _idUsuarioSesion = req.user.id_usuario

    try {

        const chat = await Chat.findOne({
            where: {
                id_interes: _idInteres
            }
        })

        const interes = await Interes.findOne({
            where: {
                id_interes: _idInteres
            },

            include: [
                { model: Usuario, as: "interesado", attributes: ["id_usuario", "nombre_usuario"] },
                { model: Usuario, as: "autor", attributes: ["id_usuario", "nombre_usuario"] }
            ]
        })

        const mensajes = await Mensaje.findAll({
            where: {
                id_chat: chat.id_chat,
                id_mensaje: {
                    [Op.gt]: id_ultimo_mensaje
                }
            },

            include: [
                { model: Usuario, as: "emisor", attributes: ["id_usuario", "nombre_usuario"] }
            ],

            order: [["id_mensaje", "ASC"]]
        })

        if (_idUsuarioSesion !== interes.autor.id_usuario && _idUsuarioSesion !== interes.interesado.id_usuario) {
            return res.status(403).render("./chat/accesoProhibido", {
                titulo: "Acceso prohibido",
                mensaje: "No tenés permiso para ver esta conversación."
            });
        }

        res.status(200).json({
            mensajes: mensajes.map(m => ({
                id_mensaje: m.id_mensaje,
                contenido: m.contenido,
                id_usuario: m.emisor.id_usuario,
                nombreUsuario: m.emisor.nombre_usuario
            })),
            estadoInteres: interes.estado
        })
    } catch (error) {
        console.error("Error al obtener mensajes nuevos:", error);
        return res.status(500).json({ msj_confirmacion: "No se pudieron obtener los mensajes" });
    }
}

export async function enviarMensaje(req, res){

    const _idChat = req.params.id_chat
    const mensaje = req.body.textAreaContent
    const _idUsuario = req.user.id_usuario

    try {

        const interesado = await Chat.findOne({
            where: {
                id_chat: _idChat
            },

            include: [
                { model: Interes, required: true, attributes: ["id_interesado", "id_autor", "estado"], as: "interes" }
            ]
        })

        if(interesado.interes.estado === "activo"){
            const estadoCambiado = await Interes.update(
                { estado: "en_negociacion" },
                {
                    where: {
                        id_interesado: interesado.interes.id_interesado,
                        estado: "activo"   
                    }
                }
            )

            if(!estadoCambiado){
                return res.status(403).json({ msj: "Error al cambiar estado del interes" });
            }
        }

        const nuevoMensaje = await Mensaje.create({
            id_chat: _idChat,
            id_emisor: _idUsuario,
            contenido: mensaje
        })

        const usuario = await Usuario.findOne({
            where: {
                id_usuario: _idUsuario
            },

            attributes: ["id_usuario", "nombre_usuario"]
        })

        const objResult = {
            nombreUsuario: usuario.nombre_usuario,
            id_mensaje: nuevoMensaje.id_mensaje,
            nuevoMensaje: nuevoMensaje.contenido
        }

        res.status(200).json({ objResult })
    } catch (error) {
        res.status(500).json({ msj: "Error al registrar mensaje" + error })
    }
}

export async function marcarEstado(req, res){
    
    const _idInteres = parseInt(req.params.id_interes)
    const _estadoAcuerdo = req.params.estadoAcuerdo
    const _idUsuarioSesion = req.user.id_usuario

    const estadoInteres = await Interes.update(
        { estado: "finalizado", estado_acuerdo: _estadoAcuerdo },

        {
            where: {
                id_interes: _idInteres,
                estado: {
                    [Op.in]: ["activo", "en_negociacion"]
                }
            }
        }
    )

    if(!estadoInteres){
        
        return res.status(500).json({ mensaje: "Error al marcar estado del interes" })
    
    } else if(estadoInteres.length === 0) {
        
        return res.status(409).json({ msj_confirmacion: "El interés no existe o ya fue finalizado" })
    
    } else {

        const objResult = {
            estadoTexto: "Estado del interés",
            estadoAcuerdo: _estadoAcuerdo === "acordado" ? true : false
        }
        res.status(200).json({ objResult })
    }
}