import { Usuario } from "../models/Usuario.js"
import { Publicacion } from "../models/Publicacion.js"
import { Publicacion_Etiqueta } from "../models/Publicacion_Etiqueta.js"
import { Imagen } from "../models/Imagen.js"
import { Imagen_Etiqueta } from '../models/Imagen_Etiqueta.js'
import { Etiqueta } from "../models/Etiqueta.js"
import { Favoritos } from '../models/Favoritos.js'
import { Colección } from '../models/Colección.js'
import { Publicacion_Favoritos } from '../models/Publicacion_Favoritos.js'
import { Op, literal, Sequelize } from 'sequelize'
import { Publicacion_Colecciones } from '../models/Publicacion_Colecciones.js'
import { Motivo } from '../models/Motivo.js'
import { DenunciaPublicacion } from '../models/DenunciaPublicacion.js'
import { Notificacion } from '../models/Notificacion.js'


const MIN_VOTOS = 5

const SQL_PROMEDIO = `(
    SELECT COALESCE(AVG(v.puntaje), 0)
    FROM valorizacion v
    JOIN imagen i ON i.id_img = v.id_img
    WHERE i.id_post = "Publicacion"."id_post"
    )`
    
const SQL_VOTOS = `(
    SELECT COUNT(*)
    FROM valorizacion v
    JOIN imagen i ON i.id_img = v.id_img
    WHERE i.id_post = "Publicacion"."id_post"
)`
        
const ordenMap = {
    fecha_desc: [["fh_publicacion", "DESC"]],
    fecha_asc: [["fh_publicacion", "ASC"]],
    titulo_asc: [["titulo", "ASC"]],
    titulo_desc: [["titulo", "DESC"]],
    usuario_asc: [[Usuario, "nombre_usuario", "ASC"]],
    mejor_valorado: [[literal(SQL_PROMEDIO), "DESC"], [literal(SQL_VOTOS), "DESC"]],
    mas_votado: [[literal(SQL_VOTOS), "DESC"], [literal(SQL_PROMEDIO), "DESC"]],
}

function prioridadRanking(ordenSeleccionado) {
    if (ordenSeleccionado.includes("mejor_valorado") || ordenSeleccionado.includes("mas_votado")) {
        return [[ literal(`CASE WHEN ${SQL_VOTOS} >= ${MIN_VOTOS} THEN 0 ELSE 1 END`), "ASC" ]]
    }
    return []
}

export async function buscarPost(req, res) {
    
    let postTag = req.query.etiqueta ? req.query.etiqueta : ""
    let imgTag = req.query.img_etiqueta ? req.query.img_etiqueta : ""
    let postQuery = req.query.buscador ? req.query.buscador.trim() : ""
 
    let ordenSeleccionado = req.query.orden
        ? (Array.isArray(req.query.orden) ? req.query.orden : [req.query.orden])
        : []
 
    const orderClause = [
        ...prioridadRanking(ordenSeleccionado),
        ...ordenSeleccionado
            .filter(o => ordenMap[o])
            .flatMap(o => ordenMap[o]),
    ]
   
    try {
        if (imgTag) {
            const queryResult = await getImgTag(imgTag, orderClause)
            return await cargarDatosPosts(req, res, queryResult, `#${imgTag}`, ordenSeleccionado, "", imgTag)
        }

        if (postTag) {
            const queryResult = await getPostTag(postTag, orderClause)
            return await cargarDatosPosts(req, res, queryResult, `#${postTag}`, ordenSeleccionado, postTag, imgTag)
        }

        if (postQuery === "" && !postTag && !imgTag) {
            const queryResult = await Publicacion.findAll({
                
                where: {
                    estado: "activa"
                },
                
                include: [
                    { model: Usuario, required: true },
                    { model: Etiqueta, required: false },
                    { model: Imagen, required: true },
                ],

                order: orderClause
            })
            return await cargarDatosPosts(req, res, queryResult, "", ordenSeleccionado, "", "")
        }

        if (postQuery.startsWith("#")) {
            postQuery = postQuery.split("#")[1]
            const queryResult = await getPostQuery(postQuery, orderClause)
            return await cargarDatosPosts(req, res, queryResult, `#${postQuery}`, ordenSeleccionado, "", "")
        }

        const queryResult = await getPostQuery(postQuery, orderClause)
        return await cargarDatosPosts(req, res, queryResult, postQuery, ordenSeleccionado, "", "")

    } catch (error) {
        res.status(400).send(`Ocurrió un error al mostrar las publicaciones: ${error}`)
    }
}

// Obtener publicaciones que coincidan con la etiqueta de una publicacion
async function getPostTag(tag, order) {
    return await Publicacion.findAll({
        where: {
            [Op.or]: [
                { '$Etiqueta.nom_etiqueta$': { [Op.iLike]: `%${tag}%` } },
                { '$Tags.nom_etiqueta$': { [Op.eq]: tag } }
            ],
            estado: "activa",
        },
        include: [
            { model: Usuario, required: true },
            { model: Etiqueta, required: true },
            { model: Imagen, required: true },
            { model: Etiqueta, as: "Tags", required: true }
        ],

        order
    })
}

// Obtener publicaciones que coincidan con la etiqueta de imagen recibida
async function getImgTag(img_tag, order) {
    const tagsQuery = await Etiqueta.findAll({
        where: { '$Etiqueta.nom_etiqueta$': { [Op.eq]: img_tag } },
        include: [{ model: Imagen_Etiqueta }]
    })

    const imageIds = tagsQuery[0].Imagen_Etiqueta.map(img => img.id_img)

    const imagesQuery = await Imagen.findAll({
        where: { id_img: { [Op.in]: imageIds } },
        include: [{ model: Publicacion }]
    })

    const postIds = imagesQuery.map(post => post.Publicacion.id_post)

    return await Publicacion.findAll({
        where: { 
            id_post: { 
                [Op.in]: postIds 
            },
            estado: "activa" 
        },
        include: [
            { model: Usuario, required: true },
            { model: Etiqueta, required: true },
            { model: Imagen, required: true },
        ],
        order
    })
}

// Filtrar publicaciones por valor de la barra de búsqueda
async function getPostQuery(query, order) {
    const tagsQuery = await Etiqueta.findAll({
        where: {
            [Op.or]: [
                { '$Etiqueta.nom_etiqueta$': { [Op.iLike]: `%${query}%` } },
                { '$Etiqueta.nom_etiqueta$': { [Op.startsWith]: `%${query}%` } }
            ]
        },
        include: [{ model: Imagen_Etiqueta }]
    })

    let imageIds = tagsQuery.flatMap(img => img.Imagen_Etiqueta.map(img2 => img2.id_img))

    const imagesQuery = await Imagen.findAll({
        where: { id_img: { [Op.in]: imageIds } },
        include: [{ model: Publicacion }]
    })

    const postIds = imagesQuery.map(post => post.Publicacion.id_post)

    return await Publicacion.findAll({
        where: {
            [Op.or]: [
                { '$Publicacion.titulo$': { [Op.iLike]: `%${query}%` } },
                { '$Publicacion.descripcion$': { [Op.iLike]: `%${query}%` } },
                { '$Usuario.nombre_usuario$': { [Op.iLike]: `%${query}%` } },
                { '$Etiqueta.nom_etiqueta$': { [Op.like]: `%${query}%` } },
                { id_post: { [Op.in]: postIds } }
            ],
            estado: "activa",
        },
        include: [
            { model: Usuario, required: true },
            { model: Etiqueta, required: false },
            { model: Imagen, required: true },
        ],

        order
    })
}
//Mostrar publicaciones con filtros aplicados
async function cargarDatosPosts(req, res, queryResult, query, orden, postTag, imgTag){
        
    let eventos = [] // Valores --> "postsDenunciados", "postsDadasDeBaja", "denunciasDesestimadas"

    if (req.user && req.user.estado == 'activa') {
        //Verificar en cada publicación si el usuario autenticado lo tiene guardado como favorito
        //Primero se verifica que el usuario esté logueado y su cuenta se encuentre activa

        //Publicaciones guardadas en favoritos del usuario autenticado
        let postsFavorito = await Publicacion_Favoritos.findAll({
            where: {
                id_favoritos: req.user.id_usuario
            },

            order: [['id_post', 'ASC']]
        })

        //Colecciones creadas por el usuario autenticado
        let userColecciones = await Colección.findAll({
            where: {
                id_usuario: req.user.id_usuario
            }
        })

        //Ids de las colecciones obtenidas de la consulta anterior
        let mapidsColecciones = userColecciones.map(
            colección => colección.id_colección
        )

        //Publicaciones guardadas en las colecciones creadas por el usuario autenticado
        let postsColecciones = await Publicacion_Colecciones.findAll({
            where: {
                id_colección: {
                    [Op.in]: mapidsColecciones
                }
            }
        })

        //Colecciones creadas por el usuario AUTENTICADO
        let userAuthColecciones = await Colección.findAll({
            where: {
                id_usuario: req.user.id_usuario
            }
        })

        const mapidsColecciones2 = userAuthColecciones.map(
            colección => colección.id_colección
        )

        let postsUserAuthColecciones = await Publicacion_Colecciones.findAll({
            where: {
                id_colección: {
                    [Op.in]: mapidsColecciones2
                }
            }
        })

        let motivos = await Motivo.findAll({
            attributes: ["id_motivo", "nombre"]
        })

        let arr_motivos = motivos.map(m => m.nombre)

        // Hallar pubicaciones del autor dadas de baja
        let postsDadasDeBaja = await getPostsDadasDeBaja(req.user.id_usuario)
        postsDadasDeBaja.length > 0 ? eventos.push('postsDadasDeBaja') : ''

        // Hallar publicaciones denunciadas del autor
        let postsDenunciados = await getpostsDenunciados(req.user.id_usuario, "no leidas")
        postsDenunciados.length > 0 ? eventos.push('postsDenunciados') : ''
        
        // Hallar publicaciones denunciadas NOTIFICADAS del autor
        let postsDenunciadosLeidos = await getpostsDenunciados(req.user.id_usuario, "leidas")

        // Hallar publicaciones con denuncias desestimadas
        let denunciasDesestimadas = await getdenunciasDesestimadas(
            req.user.id_usuario
        )
        denunciasDesestimadas.length > 0
            ? eventos.push('denunciasDesestimadas')
            : ''
        
        //Obtener notificaciones del usuario en sesión
        const notificaciones = await Notificacion.findAll({
            where: {
                id_usuario_destinatario: req.user.id_usuario
            }
        })

        //Extraer notificaciones no leidas
        const notificacionesNuevas = notificaciones.filter(n => !n.notificacion_leida)
        
        res.render('index', {
            posts: queryResult,
            contenido: "publicación",
            queryResult,
            orden,
            postTag,
            imgTag,
            query,
            postsFavorito,
            userColecciones,
            userAuthColecciones,
            postsColecciones,
            postsUserAuthColecciones,
            arr_motivos,
            postsDenunciados,
            postsDenunciadosLeidos,
            postsDadasDeBaja,
            denunciasDesestimadas,
            eventos,
            notificacionesNuevas
        })
    } else if (req.user && req.user.estado === 'inactiva') {
        res.render('cuentaInhabilitada')
    } else {
        res.render('index', {
            posts: queryResult,
            contenido: "publicación",
            queryResult,
            orden,
            postTag,
            imgTag,
            query,
        })
    }
}

async function getPostsDadasDeBaja(_idUsuario) {
    const result = await Publicacion.findAll({
        where: {
            estado: 'inactiva',
            baja_notificada: false,
            id_usuario: _idUsuario,
            tipo_usuario_baja: "validador"
        }
    })

    return result
}

async function getpostsDenunciados (_idUsuario, tipo) {

    const denunciasLeidas = tipo === "no leidas" ? false : true

    let posts = await Publicacion.findAll({
        where: {
            id_usuario: _idUsuario,
            estado: 'activa'
        },

        include: [
            {
                model: DenunciaPublicacion,
                as: 'DenunciaPublicación',
                where: {
                    estado: 'pendiente',
                    notificada: denunciasLeidas
                },
                required: true,
                include: [
                    {
                        model: Motivo
                    }
                ],
                order: [['fh_denuncia', 'DESC']]
            }
        ]
    })

    const postsDenunciados = posts.map(p => ({
        titulo: p.titulo,
        denuncia: p.DenunciaPublicación.map(info => ({
            motivo: info.Motivo.nombre,
            descripción: info.descripción
        }))
    }))

    return postsDenunciados
}

async function getdenunciasDesestimadas (_idUsuario) {
    const result = await Publicacion.findAll({
        where: {
            id_usuario: _idUsuario,
            estado: 'activa'
        },
        attributes: ['titulo'],

        include: [
            {
                model: DenunciaPublicacion,
                as: 'DenunciaPublicación',
                where: {
                    estado: 'desestimada',
                    desestimacion_notificada: false
                },
                required: true
            }
        ]
    })

    return result
}