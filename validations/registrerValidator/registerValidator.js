import * as z from "zod"

// Patrones para nombre y apellido
const name_regex = /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,19}$/
const lastname_regex = /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,19}$/

//Patron para nombre de usuario(se permiten caracteres, numeros, guion bajo, puntos y que tenga entre 4 y 20 caracteres) 
const username_regex = /^[A-Za-z]([A-Za-z0-9_.]){4,20}$/

//Patron para la contraseña (debe tener minimamente minuscula, mayuscula, numeros y que tenga entre 7 y 30 caracteres, los caracteres especiales son opcionales)
const password_regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\d])(?=.*[^\w\d\s]).{7,30}$/


// Patrones por tipo de DNI
/*const dni_patterns = {
  "DNI": { regex: /^[0-9]{8}$/, error: "El DNI debe tener exactamente 8 dígitos numéricos" },
  "Libreta Cívica(CV)": { regex: /^[0-9]{6,7}$/, error: "La Libreta Cívica debe tener entre 6 y 7 dígitos numéricos" },
  "Libreta de Enrolamiento(LE)": { regex: /^[0-9]{6,7}$/, error: "La Libreta de Enrolamiento debe tener entre 6 y 7 dígitos numéricos" },
  "Pasaporte": { regex: /^[A-Z]{3}[0-9]{6}$/, error: "El Pasaporte debe tener el formato AAA000000 (3 letras mayúsculas + 6 dígitos)" },
  "Cédula de Identidad(CI)": { regex: /^[0-9]{7,8}$/, error: "La Cédula de Identidad debe tener entre 7 y 8 dígitos numéricos" },
}*/

//const tipos_dni_validos = Object.keys(dni_patterns)

// Objeto que valida cada input del formulario recibido
const Registro = z.object({
  //Nombre de usuario
  username: z.string().regex(username_regex, "Nombre de usuario -> Solo admite una letra como primer caracter, seguido de caracteres, numeros, puntos, guiones bajos y entre 4 y 20 caracteres"),

  // Nombre
  name: z.string().regex(
    name_regex,
    "Nombre -> Solo admite una mayúscula como primer carácter, el resto en minúscula y entre 4 y 20 caracteres"
  ),

  // Apellido
  lastname: z.string().regex(
    lastname_regex,
    "Apellido -> Solo admite una mayúscula como primer carácter, el resto en minúscula y entre 4 y 20 caracteres"
  ),

  // Fecha de nacimiento
  birthday: z.iso.date("Fecha de Nacimiento -> Fecha vacía o inválida"),

  // Genero
  genre: z.enum(["Masculino", "Femenino", "No especificar"], {
    error: "Género -> No ha elegido el género"
  }),

  // Mail
  mail: z.email("Mail -> No válido o vacío"),

  password: z.string().regex(password_regex, "Contraseña -> Debe tener al menos una minuscula, mayuscula, un numero, un caracter especial y entre 7 y 30 caracteres"),
  
  password_confirm: z.string()
  /*
  // Tipo de DNI
  dni_type: z.enum(["DNI", "Libreta Cívica(CV)", "Libreta de Enrolamiento(LE)", "Pasaporte", "Cédula de Identidad(CI)"], {
    error: "Tipo DNI -> No ha elegido su tipo de DNI"
  }),

  // Numero de DNI (validacion base, la validacion cruzada con dni_type se hace abajo)
  dni_number: z.string().min(1, "Número de DNI -> No puede estar vacío"),
  */

  /*
    superRefine() para validar que ambas contraseñas sean iguales
    Si falla, se añade más de un error de validación a diferencia de refine()
  */
}).superRefine(({ password_confirm, password }, ctx) => {
  if (password_confirm !== password) {
    ctx.addIssue({
      code: "custom",
      message: "Confirmar contraseña -> Las contraseñas no son iguales",
      path: ['password_confirm']
    });
  }
});
/*
// Validacion cruzada: dni_number segun dni_type
.refine(
  ({ dni_type, dni_number }) => {
    const pattern = dni_patterns[dni_type]
    if (!pattern) return false
    return pattern.regex.test(dni_number)
  },
  ({ dni_type }) => ({
    message: dni_patterns[dni_type]?.error ?? "Número de DNI -> No válido",
    path: ["dni_number"],
  })
)
*/
export function validarFormRegistro(registro) {
  const resultado = Registro.safeParse(registro)
  if (resultado.success === false) {
    return {
      success: false,
      errors: z.flattenError(resultado.error).fieldErrors
    }
  }

  return { success: true }
}