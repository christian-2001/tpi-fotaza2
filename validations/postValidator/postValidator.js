import * as z from "zod"

const title_regex = /^[A-Z]([\w\W\d\D]){0,24}$/

const tags_regex = /^[A-Za-záéíóúÁÉÍÓÚ]([A-Za-záéíóúÁÉÍÓÚ\d_])*$/

const etiquetaPost = z.string().trim().regex(tags_regex, "Etiqueta/s no valida/s para la publicación").min(1, "Etiqueta/s vacia/s para la publicación").max(25, "Maximo 25 caracteres para cada etiqueta de la publicación");
const etiquetaImg = z.string().trim().regex(tags_regex, "Etiqueta/s no valida/s para la imagen").min(1, "Etiqueta/s vacia/s para la imagen").max(25, "Maximo 25 caracteres para cada etiqueta de la imagen");

const UMBRAL_ETIQUETAS_POST = 5
const UMBRAL_ETIQUETAS_IMAGEN = 7

const Imagen = z.object({
    tags: z.array(etiquetaImg).min(1, "Minimo 1 etiqueta para cada imagen").max(7, "Maximo 7 etiquetas para cada imagen"),
    license: z.boolean(),
    customText: z.string().trim().max(25, "Maximo 25 caracteres para el texto personalizado").optional(),
  }).transform((img) => ({
    ...img,
    // si no hay licencia/copyright, el texto personalizado se descarta
    customText: img.license ? (img.customText || "fotaza2") : undefined,
  }));

const Post = z.object({
    title: z.string("Se requiere ingresar un titulo a la publicacion").regex(title_regex, "Titulo de publicacion no valida"),

    description: z.string()
    .refine((val) => val.length <= 150, { error: "Maxima cantidad de caracteres para la descripción superada" }),

    images: z.array(Imagen).min(1, "La publicacion debe tener al menos una imagen"),

    postTags: z.array(etiquetaPost).max(5, "Maximo 5 etiquetas para la publicación")
})

export function validarPost(post) {
    const resultado = Post.safeParse(post)
    if (resultado.success === false) {
        return {
            success: false,
            errors: z.flattenError(resultado.error).fieldErrors
        }
    }

    return { success: true }
}