import { v2 as cloudinary } from "cloudinary"
import { validarPost } from "../validations/postValidator/postValidator.js"
import { Imagen } from "../models/Imagen.js"
import { Publicacion } from "../models/Publicacion.js"
import { Etiqueta } from "../models/Etiqueta.js"
import { Interes } from "../models/Interes.js"
import { Publicacion_Etiqueta } from "../models/Publicacion_Etiqueta.js"
import { Imagen_Etiqueta } from "../models/Imagen_Etiqueta.js"
import { getImagenUrl } from "../utils/cloudinaryHelper.js"
import { Op, Sequelize } from "sequelize"
import sequelize from "../db/config.js"


export function postIndex(req, res) {
    res.render("./post/postForm", {
        accion: "crear"
    })
}

export async function subirPost(req, res) {
    const f_titulo = req.body.formTitle
    const f_descripcion = req.body.formDescription
    const f_imagenes = req.body.formImages
    const f_post_etiquetas = req.body.formPostTags

    try {
        //Validación con Zod
        const postValidado = validarPost({
            title: f_titulo.trim(),
            description: f_descripcion.trim(),
            images: f_imagenes.map((img) => ({
                tags: img.img_tags,
                license: img.copyright,
                customText: img.customText,
            })),
            postTags: f_post_etiquetas
        })
        
        if (postValidado.success === false) {
            const arr_errores = Object.values(postValidado.errors).flat()

            return res.status(400).json({
                erroresPost: arr_errores
            })
        }
        //Validación con Zod

        //Crear publicacion
        const nuevaPublicacion = await Publicacion.create({
            titulo: f_titulo,
            descripcion: f_descripcion,
            id_usuario: req.user.id_usuario
        })

        //Etiquetas del post
        for (const postTag of f_post_etiquetas) {
            const nuevaEtiqueta = await Etiqueta.create({ nom_etiqueta: postTag })

            await Publicacion_Etiqueta.create({
                id_post: nuevaPublicacion.id_post,       
                id_etiqueta: nuevaEtiqueta.id_etiqueta   
            })
        }

        //Imagenes
        for (const img of f_imagenes) {
            const textBase64 = img.img_src
            const imgBuffer = Buffer.from(textBase64.split(",")[1], "base64")

            // Subir a Cloudinary
            const uploadResult = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload_stream(
                    { public_id: img.img_name },
                    (error, result) => error ? reject(error) : resolve(result)
                ).end(imgBuffer)
            })

            // Crear imagen en BD
            const nuevaImagen = await Imagen.create({
                nombre_img: uploadResult.public_id,
                img_path: uploadResult.secure_url,
                copyright: img.copyright,
                texto_personalizado: (img.customText === "") ? null : img.customText,
                extension: uploadResult.format,
                id_post: nuevaPublicacion.id_post   
            })

            // Etiquetas de la imagen
            for (const imgTag of img.img_tags) {
                const nuevaEtiqueta = await Etiqueta.create({ nom_etiqueta: imgTag })

                await Imagen_Etiqueta.create({
                    id_img: nuevaImagen.id_img,          
                    id_etiqueta: nuevaEtiqueta.id_etiqueta
                })
            }
        }

        // Redirigir a Home
        return res.status(200).json({ msj: "Publicacion subida exitosamente" })

    } catch (error) {
        console.error("Error al subir la publicacion:", error)
        return res.status(500).send({ msj: "Error al subir la publicacion", err: error })
    }
}

export async function editarPost(req, res){
    const _idPost = req.params.id_post

    try {
        //Hallar publicación segun id del mismo y que se encuentre activa
        const publicacionHallada = await Publicacion.findOne({
            where: {
                estado: "activa",
                id_post: _idPost
            },

            include: [
                { 
                    model: Imagen, 
                    attributes: ["id_img", "id_post", "nombre_img", "img_path", "copyright", "texto_personalizado"],
                    include: [
                        { model: Etiqueta },
                        { model: Interes, attributes: ["id_interes", "id_img", "estado"] }
                    ] 
                },
                { model: Etiqueta },
            ],

            attributes: ["id_post", "titulo", "descripcion", "estado"]
        })

        //Si no se halló la publicación
        if(!publicacionHallada){
            return res.status(404).json({ msj: "Publicacion no hallada" })
        }

        //Guardar publicación mapeada obteniendo la imagen con texto personalizado (copyright)
        const mapPublicacion = {
            ...publicacionHallada.dataValues,
            img_path_copyright: publicacionHallada.Imagens.map(i => getImagenUrl(i))
        }

        //Arrays de etiquetas de la publicación y de sus imagenes respectivamente
        let etiquetasPost = publicacionHallada.Etiqueta.map(e => `${e.nom_etiqueta}`).join(" ")

        let etiquetasImagenes = publicacionHallada.Imagens.map(i => ({
            idImg: i.id_img,
            etiquetas: i.Etiqueta.map(ie => `${ie.nom_etiqueta}`).join(" ")
        }))

        res.status(200).render("./post/postForm", {
            accion: "editar",
            mapPublicacion,
            etiquetasPost,
            etiquetasImagenes,
            idPost: publicacionHallada.id_post
        })
    } catch (error) {
        res.status(500).json({ msj: "Error al cargar datos de la publicacion a editar" })
    }
}

export async function guardarCambiosPost(req, res) {

    const _idAutor = req.user.id_usuario
    const _idPost = req.body.idPost
    const f_titulo = req.body.formTitle
    const f_descripcion = req.body.formDescription
    const f_imagenes = req.body.formImages || []
    const f_post_etiquetas = req.body.formPostTags
    const arrayPublicIds = [] //Guarda nombres de imágenes nuevas y subidas a Cloudinary utilizado para borrarlas en el acto en caso de ocurrir un error en alguna operación
    let transaccionConfirmada = false // Flag que cambia de valor si la transacción ha sido exitosa o se mantiene al ocurrir un error 

    //Validacion con Zod
    const postValidado = validarPost({
        title: f_titulo.trim(),
        description: f_descripcion.trim(),
        images: f_imagenes.map((img) => ({
            tags: img.img_tags,
            license: img.copyright,
            customText: img.customText,
        })),
        postTags: f_post_etiquetas
    })
    
    if (postValidado.success === false) {
        const arr_errores = Object.values(postValidado.errors).flat()
        console.log(arr_errores)
        return res.status(400).json({
            erroresPost: arr_errores
        })
    }
    //Validacion con Zod

    try {
        // La transacción devuelve los public_id siendo los nombres de la imagenes borradas en la BD
        const publicIdsABorrar = await sequelize.transaction(async t => {

            const publicacion = await Publicacion.findOne({
                where: { 
                    id_post: _idPost, 
                    id_usuario: _idAutor 
                },
                transaction: t
            })

            if (!publicacion){
                return res.status(404).json({ msj404post: "Publicación no hallada"})
            }

            if (f_imagenes.length === 0){
                return res.status(404).json({ msj404imagen: "La publicación necesita al menos una imagen"})
            } 

            // Etiquetas de la publicación del formulario (etiquetas existentes y nuevas)
            const idsEtiquetasPost = await obtenerIdsEtiquetas(f_post_etiquetas, t)
            await sincronizarEtiquetas(Publicacion_Etiqueta, "id_post", _idPost, idsEtiquetasPost, t)

            // Imágenes (alta, etiquetas y baja)
            const publicIds = await editarImagenes(f_imagenes, _idPost, t, res, arrayPublicIds)

            // Título y descripción
            publicacion.titulo = f_titulo
            publicacion.descripcion = f_descripcion // ajustá al nombre real de la columna
            await publicacion.save({ transaction: t })

            return publicIds
        })

        //Si la transacción ha sido exitosa
        transaccionConfirmada = true
        // Fuera de la transacción despues de las consultas a la bd
        await borrarEnCloudinary(publicIdsABorrar)

        return res.status(200).json({ msj200Exito: "Publicación actualizada" })
    } catch (error) {
        console.error(error)

        //Si ocurrió un error en la transacción, se borran en Cloudinary las imagenes nuevas alojadas
        if (!transaccionConfirmada) {
            await borrarEnCloudinary(arrayPublicIds)
        }

        const status = error.status || 500
        return res.status(status).json({ msjStatusError: "Error al guardar los cambios" })
    }
}

export async function borrarPost(req, res){
    const _idPost = parseInt(req.params.id_post)

    try{
        const publicacion = await Publicacion.findOne({
            where: {
                id_post: _idPost
            }
        })

        if(!publicacion) return res.status(404).json({ msj: "Publicación no hallada"})

        publicacion.estado = "inactiva"
        publicacion.tipo_usuario_baja = "autor"
        await publicacion.save()

        return res.status(200).json({ msj: "Publicacion borrada exitosamente" })
    } catch (error) {
        console.error(error)
        return res.status(500).send({ msj: "Error al borrar la publicación" })
    }
}

//====================================== IMÁGENES ======================================

async function editarImagenes(f_imagenes, _idPost, t, res, arrayPublicIds) {

    const imgsActuales = await Imagen.findAll({
        where: { 
            id_post: _idPost 
        },
        transaction: t
    })

    const idsQueQuedan = [] // existentes que siguen + nuevas

    for (const img of f_imagenes) {
        let imagen

        if (Number.isInteger(img.idImg) && img.idImg > 0) {
            // Imagen existente: tiene que pertenecer a esta publicación
            imagen = imgsActuales.find(i => i.id_img === img.idImg)
            if (!imagen) return res.status(400).json({ msj400imagen: "La imagen no pertenece a la publicación"})
        } else {
            // Imagen nueva
            const textBase64 = img.img_src
            const imgBuffer = Buffer.from(textBase64.split(",")[1], "base64")

            // Subida de la imagen a Cloudinary
            const uploadResult = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload_stream(
                    { public_id: img.img_name },
                    (error, result) => error ? reject(error) : resolve(result)
                ).end(imgBuffer)
            })

            //Guardar nombres de imagenes nuevas subidas a Cloudinary
            arrayPublicIds.push(uploadResult.public_id)

            //Crear imagen en la bd con algunos datos de la imagen subida a Cloudinary
            imagen = await Imagen.create({
                nombre_img: uploadResult.public_id,
                img_path: uploadResult.secure_url,
                copyright: img.copyright,
                texto_personalizado: img.copyright ? img.customText : null,
                extension: uploadResult.format,
                id_post: _idPost
            }, 
            { transaction: t }
            )
        }

        idsQueQuedan.push(imagen.id_img)

        // Etiquetas de esta imagen del formulario (etiquetas existentes y nuevas)
        const idsEtiquetas = await obtenerIdsEtiquetas(img.img_tags, t)
        await sincronizarEtiquetas(Imagen_Etiqueta, "id_img", imagen.id_img, idsEtiquetas, t)
    }

    // Borrado: las que estaban en la BD y ya no vienen del formulario
    const imgs_a_borrar = imgsActuales.filter(i => !idsQueQuedan.includes(i.id_img))

    if (imgs_a_borrar.length > 0) {
        // El cascade de la BD limpia imagen_etiqueta, notificacion, interes, etc.
        await Imagen.destroy({
            where: { 
                id_img: { 
                    [Op.in]: imgs_a_borrar.map(i => i.id_img) 
                } 
            },
            transaction: t
        })
    }

    return imgs_a_borrar.map(obtenerPublicId).filter(Boolean)
}

//====================================== ETIQUETAS (sirve para publicación e imagen) ======================================

async function obtenerIdsEtiquetas(nombresEtiquetas, t) {

    //Normalizar nombres de etiquetas
    const nombres = [...new Set(
        (nombresEtiquetas || []).map(n => n.trim()).filter(Boolean)
    )]

    //Obtener ids de las etiquetas normalizadas (existentes o nuevas)
    const ids = []
    for (const nombre of nombres) {
        const [etiqueta] = await Etiqueta.findOrCreate({
            where: { 
                nom_etiqueta: nombre 
            },
            transaction: t
        })
        ids.push(etiqueta.id_etiqueta)
    }
    return ids
}

async function sincronizarEtiquetas(Modelo, campoFk, idFk, idsNuevos, t) {

    //Obtener etiquetas actuales o existentes
    const actuales = await Modelo.findAll({
        where: { 
            [campoFk]: idFk 
        },
        attributes: ["id_etiqueta"],
        transaction: t
    })

    const idsActuales = actuales.map(a => a.id_etiqueta)

    //Ids de etiquetas a quitar y a agregar
    const aQuitar = idsActuales.filter(id => !idsNuevos.includes(id))
    const aAgregar = idsNuevos.filter(id => !idsActuales.includes(id))

    //Quitar o borrar etiquetas que dejaron de existir en el formulario
    if (aQuitar.length > 0) {
        await Modelo.destroy({
            where: {
                [campoFk]: idFk,
                id_etiqueta: { 
                    [Op.in]: aQuitar 
                }
            },
            transaction: t
        })
    }

    //Agregar o insertar etiquetas nuevas 
    if (aAgregar.length > 0) {
        await Modelo.bulkCreate(
            aAgregar.map(id_etiqueta => ({ 
                [campoFk]: idFk, 
                id_etiqueta })
            ),
            { transaction: t }
        )
    }
}

//Cloudinary

function obtenerPublicId(img) {
    if (img.nombre_img) return img.nombre_img
}

async function borrarEnCloudinary(publicIds) {
    try {
        const resultados = await Promise.all(
            publicIds.map(id => cloudinary.uploader.destroy(id))
        )

        resultados.forEach((r, i) => {
            if (r.result !== "ok") {
                console.error("Imagen huérfana en Cloudinary:", publicIds[i], r)
            }
        })

    } catch (error) {
        console.error("Falló al menos una eliminación en Cloudinary:", error)
    }
}