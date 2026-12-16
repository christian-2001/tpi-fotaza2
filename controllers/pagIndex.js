import { Usuario } from '../models/Usuario.js'
import { Publicacion } from '../models/Publicacion.js'
import { Publicacion_Etiqueta } from '../models/Publicacion_Etiqueta.js'
import { Imagen } from '../models/Imagen.js'
import { Imagen_Etiqueta } from '../models/Imagen_Etiqueta.js'
import { Etiqueta } from '../models/Etiqueta.js'
import { Favoritos } from '../models/Favoritos.js'
import { Colección } from '../models/Colección.js'
import { Publicacion_Favoritos } from '../models/Publicacion_Favoritos.js'
import { Op, Sequelize } from 'sequelize'
import { Publicacion_Colecciones } from '../models/Publicacion_Colecciones.js'
import { Motivo } from '../models/Motivo.js'
import { DenunciaPublicacion } from '../models/DenunciaPublicacion.js'
import { Notificacion } from '../models/Notificacion.js'
import { validarNombreColeccion } from "../validations/coleccionValidator/coleccionValidator.js"


export async function pagIndex (req, res) {
    
    let eventos = [] // Valores --> "postsDenunciados", "postsDadasDeBaja", "denunciasDesestimadas"
    
    //Publicaciones con: Titulo, Descripcion, Nombre del usuario, Fecha y hora de publicacion, Etiquetas, Imagenes
    const posts = await Publicacion.findAll({

        where: {
            estado: "activa"
        },

        include: [
            { model: Usuario },
            { model: Etiqueta },
            { model: Imagen, required: true }
        ],

        order: [["id_usuario", "DESC"]]
    })

    //Renderiza index con contenido disponible para usuario anonimo
    if (!req.user) {
        res.render('index', {
            posts,
            queryResult: null,
            orden: null,
            postTag: '',
            imgTag: '',
            query: '',
            eventos
        })
    } else if (req.user.estado == 'activa') {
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
            posts,
            contenido: "publicación",
            queryResult: null,
            orden: null,
            postTag: '',
            imgTag: '',
            query: '',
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
    } else if (req.user.estado === 'inactiva') {
        res.render('cuentaInhabilitada')
    }
}

//Guardar publicación en la seccion Favortios del usuario
export async function guardarPost_favoritos (req, res) {
    //Verifica si la publicación ya se enceuntra en la sección "Favoritos" del usuario
    let esFavorito = false

    //Guardar id de la publicación que quiero guardar
    let id_post = req.params.id_post

    try {
        //Hallar la publicación mediante id guardado
        const post = await Publicacion.findByPk(id_post)

        //Obtener id de la sección Favoritos del usuario en sesion
        const id_fav = await Favoritos.findByPk(req.user.id_usuario)

        //Verificar que exista la publicación en "Favoritos" del usuario
        esFavorito = await Publicacion_Favoritos.findOne({
            where: {
                id_post: post.id_post,
                id_favoritos: id_fav.id_favoritos
            }
        })

        //Guardar publicación en Favoritos
        if (!esFavorito) {
            //Si no está en la sección lo guardamos
            await Publicacion_Favoritos.create({
                id_post: post.id_post,
                id_favoritos: id_fav.id_favoritos
            })
            console.log('PUBLICACION GUARDADA EN FAVORITOS!!!!')
        } else {
            //En caso contrario, indica al usuario de la publicación perviamente guardada
            console.log('YA GUARDASTE LA PUBLICACIÓN COMO FAVORITO')
        }

        res.status(200).send('PUBLICACION GUARDADA EN FAVORITOS!!!!')
    } catch (error) {
        res.status(400).send(`Error al guardar la publicación ${error}`)
    }
}

export async function quitarPost_favoritos (req, res) {
    //id de la publicación
    let post_id = req.params.id_post

    //Quitar la publicación de "Favoritos"
    try {
        //Obtener id de la sección Favoritos del usuario en sesion
        const id_fav = await Favoritos.findByPk(req.user.id_usuario)

        //Hallar la publicación guardada
        const postFavorito = await Publicacion_Favoritos.findOne({
            where: {
                id_post: post_id,
                id_favoritos: id_fav.id_favoritos
            }
        })

        //Quitar publicación de la base de datos
        postFavorito.destroy()

        res.status(200).send('PUBLICACIÓN ELIMINADA DE FAVORITOS')
    } catch (error) {
        res.status(400).send(`Error al quitar la publicación ${error}`)
    }
}

export async function crearColección (req, res) {
    const n_colección = req.body.data

    const id_userSession = req.user.id_usuario

    try {

        //Validación con zod
        const validate_result = validarNombreColeccion({
            nombre: n_colección.trim()
        })

        if (validate_result.success === false) {
            //flattenError ya devuelve arrays por campo, los juntamos en uno solo
            let arr_errores = Object.values(validate_result.errors).flat()

            return res.status(400).json({ error: arr_errores })
        }
        //Validación con zod

        const nueva_colección = await Colección.create({
            nombre_colección: n_colección,
            id_usuario: id_userSession
        })

        const userColecciones = await Colección.findAll({
            where: {
                id_usuario: req.user.id_usuario
            }
        })

        //Ids de las colecciones obtenidas de la consulta anterior
        const mapidsColecciones = userColecciones.map(
            colección => colección.id_colección
        )

        //Publicaciones guardadas en las colecciones creadas por el usuario autenticado
        const postsColecciones = await Publicacion_Colecciones.findAll({
            where: {
                id_colección: {
                    [Op.in]: mapidsColecciones
                }
            }
        })
        res.status(200).json({
            nueva_colección,
            userColecciones,
            postsColecciones
        })
    } catch (error) {
        res.status(400).send(`Error al crear colección ${error}`)
    }
}

export async function guardar_en_colección (req, res) {
    const { nombreColección, postTitulo } = req.body

    try {
        const colección = await Colección.findOne({
            where: {
                nombre_colección: nombreColección
            },

            attributes: ['id_colección']
        })

        const post = await Publicacion.findOne({
            where: {
                titulo: postTitulo
            },

            attributes: ['id_post']
        })

        const result = await Publicacion_Colecciones.create({
            id_colección: colección.id_colección,
            id_post: post.id_post
        })

        const userColecciones = await Colección.findAll({
            where: {
                id_usuario: req.user.id_usuario
            }
        })

        //Ids de las colecciones obtenidas de la consulta anterior
        const mapidsColecciones = userColecciones.map(
            colección => colección.id_colección
        )

        //Publicaciones guardadas en las colecciones creadas por el usuario autenticado
        const postsColecciones = await Publicacion_Colecciones.findAll({
            where: {
                id_colección: {
                    [Op.in]: mapidsColecciones
                }
            }
        })

        res.status(200).json({ postsColecciones })
    } catch (error) {
        res.status(400).send(`Error al guardar publicación ${error}`)
    }
}

export async function quitar_de_colección (req, res) {
    const { nombreColección, postTitulo } = req.body

    try {
        const colección = await Colección.findOne({
            where: {
                nombre_colección: nombreColección
            },

            attributes: ['id_colección']
        })

        const post = await Publicacion.findOne({
            where: {
                titulo: postTitulo
            },

            attributes: ['id_post']
        })

        const post_guardado = await Publicacion_Colecciones.findOne({
            where: {
                id_post: post.id_post,
                id_colección: colección.id_colección
            }
        })

        if (post_guardado) {
            const result = await Publicacion_Colecciones.destroy({
                where: {
                    id_post: post.id_post,
                    id_colección: colección.id_colección
                }
            })

            const userColecciones = await Colección.findAll({
                where: {
                    id_usuario: req.user.id_usuario
                }
            })

            //Ids de las colecciones obtenidas de la consulta anterior
            const mapidsColecciones = userColecciones.map(
                colección => colección.id_colección
            )

            //Publicaciones guardadas en las colecciones creadas por el usuario autenticado
            const postsColecciones = await Publicacion_Colecciones.findAll({
                where: {
                    id_colección: {
                        [Op.in]: mapidsColecciones
                    }
                }
            })

            res.status(200).json({ postsColecciones })
        }
    } catch (error) {
        res.status(400).send(`Error al quitar publicación ${error}`)
    }
}

export async function denunciarPublicación (req, res) {
    const { motivo, descripción, publicación } = req.body.data
    let { id_usuario_publicación } = req.body.data
    id_usuario_publicación = parseInt(id_usuario_publicación)

    try {
        const _post = await Publicacion.findOne({
            where: {
                titulo: publicación,
                id_usuario: id_usuario_publicación
            },

            attributes: ['id_post']
        })

        const _motivo = await Motivo.findOne({
            where: {
                nombre: motivo
            },

            attributes: ['id_motivo']
        })

        const denuncia = await DenunciaPublicacion.create({
            id_post: _post.id_post,
            id_denunciante: req.user.id_usuario,
            id_motivo: _motivo.id_motivo,
            descripción: descripción
        })

        res.json({
            msj_denunciaExitosa:
                'Se ha realizado la denuncia hacia la publicación exitosamente'
        })
    } catch (error) {
        res.status(400).send(`Error al denunciar publicación ${error}`)
    }
}

export async function verificarPublicacionDenunciada (req, res) {
    const _idPost = parseInt(req.params.idPublicacion)
    const _idDenunciante = parseInt(req.user.id_usuario)

    const result = await DenunciaPublicacion.findOne({
        where: {
            id_post: _idPost,
            id_denunciante: _idDenunciante
        }
    })

    let msj_confirmacion

    if (!result) {
        msj_confirmacion =
            'NO EXISTE DENUNCIA A LA PUBLICACION POR PARTE DEL USUARIO'
    } else {
        msj_confirmacion = 'YA DENUNCIASTE ESTA PUBLICACION'
    }

    res.json({ msj_confirmacion })
}

export async function marcarLeidas (req, res) {
    const { postsObj } = req.body
    let dadasDeBaja
    let denunciadas
    let desestimadas

    try {
        if (postsObj.hasOwnProperty('dadasDeBaja')) {
            dadasDeBaja = await Publicacion.update(
                { baja_notificada: true },
                {
                    where: {
                        id_usuario: req.user.id_usuario,
                        titulo: {
                            [Op.in]: postsObj.dadasDeBaja
                        },
                        estado: 'inactiva',
                        baja_notificada: false
                    }
                }
            )
        }

        if (postsObj.hasOwnProperty('denunciados')) {
            const posts = await Publicacion.findAll({
                where: {
                    id_usuario: req.user.id_usuario,
                    titulo: {
                        [Op.in]: postsObj.denunciados
                    }
                },

                attributes: ['id_post']
            })

            const idsPostsDenunciados = posts.map(p => p.id_post)

            denunciadas = await DenunciaPublicacion.update(
                { notificada: true },
                {
                    where: {
                        id_post: {
                            [Op.in]: idsPostsDenunciados
                        },
                        estado: 'pendiente',
                        notificada: false
                    }
                }
            )
        }

        if (postsObj.hasOwnProperty('desestimadas')) {
            const posts = await Publicacion.findAll({
                where: {
                    id_usuario: req.user.id_usuario,
                    titulo: {
                        [Op.in]: postsObj.desestimadas
                    }
                },

                attributes: ['id_post']
            })

            const idsPostsDesestimadas = posts.map(p => p.id_post)

            desestimadas = await DenunciaPublicacion.update(
                { desestimacion_notificada: true },
                {
                    where: {
                        id_post: {
                            [Op.in]: idsPostsDesestimadas
                        },
                        estado: 'desestimada',
                        desestimacion_notificada: false
                    }
                }
            )
        }

        res.sendStatus(204)
    } catch (error) {
        res.status(400).send(`Error al marcar los mensajes como leidos ${error}`)
    }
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
