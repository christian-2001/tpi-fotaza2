import { validarFormRegistro } from "../validations/registrerValidator/registerValidator.js"
import { validarFormRegistro2 } from "../validations/registrerValidator/registerValidator2.js"
import { Persona } from "../models/Persona.js"
import { Usuario } from "../models/Usuario.js"
import { Favoritos } from "../models/Favoritos.js"

//const options_dni = ["DNI", "Libreta Cívica(LC)", "Libreta de Enrolamiento(LE)", "Pasaporte", "Cédula de Identidad(CI)"]
const options_genre = ["Masculino", "Femenino", "No especificar"]

//Renderiza el formulario para ingresar datos personales del cliente y crear su perfil
export function registroIndex(req, res) {
    //url que contiene el formulario
    const url = req.originalUrl

    //renderiza el formulario que contiene campos para ingresar datos personales del cliente
    res.render("./registrer/registrer", {
        options_genre: options_genre,
        current_url: url
    })
}

//Validacion de los datos obtenidos del formulario de creacion del perfil
export async function validarRegistroPerfil(req, res) {
    const url = req.originalUrl

    //const { form_nombre, form_apellido, form_fecha_nacimiento, form_genero, form_mail, form_tipodni, form_dni } = req.body
    const { form_nombre_usuario, form_nombre, form_apellido, form_fecha_nacimiento, form_genero, form_mail, form_contrasenia,  form_contrasenia_confirm } = req.body

    //Datos comunes para re-renderizar el formulario en caso de error
    const form_data = {
        form_nombre_usuario: form_nombre_usuario,
        form_name: form_nombre,
        form_last_name: form_apellido,
        form_birthday: form_fecha_nacimiento,
        form_genre: form_genero,
        options_genre: options_genre,
        form_mail: form_mail,
        form_contrasenia: form_contrasenia,
        form_contrasenia_confirm: form_contrasenia_confirm,
        current_url: url
    }

    //Validación con Zod
    const validate_result = validarFormRegistro({
        username: form_nombre_usuario?.trim(),
        name: form_nombre?.trim(),
        lastname: form_apellido?.trim(),
        birthday: form_fecha_nacimiento?.trim(),
        genre: form_genero,
        mail: form_mail?.trim(),
        password: form_contrasenia?.trim(),
        password_confirm: form_contrasenia_confirm?.trim()
    })

    if (validate_result.success === false) {
        //flattenError ya devuelve arrays por campo, los juntamos en uno solo
        const arr_errores = Object.values(validate_result.errors).flat()

        console.log(form_data)

        return res.status(400).render("./registrer/registrer", {
            ...form_data,
            error: arr_errores
        })
    }

    try {

        //Comprobar que exista el usuario con los datos recibidos
        const hallarUsuario = await Usuario.findOne({
            where: {
                nombre_usuario: form_nombre_usuario,
                nombre: form_nombre,
                apellido: form_apellido,
                fecha_nacimiento: form_fecha_nacimiento,
                genero: form_genero,
                mail: form_mail,
                contrasenia: form_contrasenia,
                estado: "activo"
            }
        })

        if(hallarUsuario){
            return res.status(409).json({ msj: "Ya existe un usuario activo con estos datos"})
        }

        //Creación del usuario
        const user = await Usuario.create({
            nombre_usuario: form_nombre_usuario,
            nombre: form_nombre,
            apellido: form_apellido,
            fecha_nacimiento: form_fecha_nacimiento,
            genero: form_genero,
            mail: form_mail,
            contrasenia: form_contrasenia,
        })

        //Creacion de la sección Favoritos para el usuario ya creado
        const user_favoritos = await Favoritos.create({
            id_usuario: user.id_usuario
        })

        /*
        return res.status(200).render("./registrer/profileConfirm", {
            msg: `Perfil de ${profile.nombre} creado/a y guardado/a exitosamente`
        })
        */

        return res.status(200).render("./login/login", {
            msj: "Usuario creado exitosamente"
        })

    } catch (error) {
        /*
        console.error("Error al registrar persona:", error)
        return res.status(500).render("./registrer/registrer", {
            ...form_data,
            error: ["Ocurrió un error interno al guardar el perfil. Intentá de nuevo más tarde."]
        })
        */

        console.error("Error al crear perfil: ", error)
        return res.status(500).render("./registrer/registrer", {
            ...form_data,
            error: ["Ocurrió un error interno al crear el perfil. Intentá de nuevo más tarde."]
        })
    }
}

//==========================================================================CREACION DE USUARIOS===============================================================================================

//Renderiza el formulario para crear un usuario
/*export function usuarioFormulario(req, res) {
    const url = req.originalUrl
    res.render("./registrer/registrer2", { current_url: url })
}*/

//Validacion de los datos obtenido del formulario para la creacion del usuario
export async function validarRegistroUsuario(req, res) {
    const url = req.originalUrl
    let { form_nombre_usuario, form_contrasenia } = req.body

    form_nombre_usuario = form_nombre_usuario.trim()
    form_contrasenia = form_contrasenia.trim()
    /*
        const validate_result = validarFormRegistro2({
            username: form_nombre_usuario,
            password: form_contrasenia
        })
    */
    //Creacion del mensaje con cadena de errores por cada dato no válido
    /*if (validate_result.success === false) {

        const arr_errores = []

        if (validate_result.errors.username) {
            arr_errores.push(validate_result.errors.username.toString())
        }
        if (validate_result.errors.password) {
            arr_errores.push(validate_result.errors.password.toString())
        }

        res.status(400).render("./registrer/registrer2", {
            error: arr_errores,
            current_url: url,
            titulo: "Registrarse",
            form_user_name: form_nombre_usuario,
        })
        return
    }*/

    //Creacion del usuario
    try {
        const user = await Usuario.create({
            nombre_usuario: form_nombre_usuario,
            contrasenia: form_contrasenia,
            id_persona: req.session.idPersonaCreada
        })

        //Creacion de la sección Favoritos para el usuario ya creado
        const user_favoritos = await Favoritos.create({

            id_usuario: user.id_usuario

        })
        

        res.status(200).render(`./registrer/userConfirm`, { msg: `El/la usuario/a ${user.nombre_usuario} ha sido creado/a exitosamente!!` })
        delete req.session.idPersonaCreada
    } catch (error) {
        res.send(`Ocurrio un error al crear el usuario/cuenta de la persona -> ${error}`)
    }
}