import * as z from "zod"

const nombreColeccion = z.object({
    nombre: z.string().regex(/^\D/, "No puede empezar con un número").min(1, "Nombre vacío").max(25, "Máximo 25 caracteres")
})

export function validarNombreColeccion(nombre) {
  const resultado = nombreColeccion.safeParse(nombre)
  if (resultado.success === false) {
    return {
      success: false,
      errors: z.flattenError(resultado.error).fieldErrors
    }
  }

  return { success: true }
}