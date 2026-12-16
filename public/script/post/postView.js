let post_comments = document.querySelectorAll(".comentario_usuario")
let comment_options = document.querySelectorAll(".comment_options")
const post_content = document.querySelector(".post_content")
const text_valorizacion = document.querySelector(".text_valorizacion p")
const notas = document.querySelector(".notas")
const stars = document.querySelectorAll(".stars")
const comment_input = document.querySelector("#comment_input")
const cant_valorizaciones = document.querySelector(".cant_valorizaciones")
const prom_valorizacion = document.querySelector(".prom_valorizacion")
const form_marcarInteres = document.forms["marcarInteres"]
const btnMarcarInteres = document.querySelector("#btnMarcarInteres")
const div_crearDenuncia_comentario = document.querySelector(".div_crearDenuncia")
console.log(div_crearDenuncia_comentario)

if(form_marcarInteres){
    form_marcarInteres.addEventListener("submit", (e) => {
        e.preventDefault()
        marcarInteresImagen(form_marcarInteres, btnMarcarInteres)
    })

    const btn_en_negociacion = form_marcarInteres.querySelector(".btn_en_negociacion")
    const btn_descartado = form_marcarInteres.querySelector(".btn_descartado")
    const btn_acordado = form_marcarInteres.querySelector(".btn_acordado")

    if(btn_en_negociacion){
        btn_en_negociacion.addEventListener("click", () => {
            display_msj("en_negociacion")
        })
    }

    if(btn_descartado){
        btn_descartado.addEventListener("click", () => {
            display_msj("descartado")
        })
    }

    if(btn_acordado){
        btn_acordado.addEventListener("click", () => {
            display_msj("acordado")
        })
    }
}

if(comment_options){
    denunciarComentario_option()
}

//div_denuncia(div_crearDenuncia_comentario)

//Variables globales que activan/desactivan clases para el textarea que contiene el comentario
//y para activar/desactivar el mensaje cuando el comentario alcanza el limite de caracteres respectivamente
let limit_msg
let textarea_styles

//document.addEventListener("DOMContentLoaded", commentOptions)

//Cada vez que se escriba en el textarea "comment_input", se ejecuta la funcion que valida el comentario
if (comment_input) {
    comment_input.addEventListener("input", validarComentario_caracteres1)
}

let comment_form = document.forms.namedItem("comment_form")

if (comment_form != undefined) {
    subirComentario()
}

async function subirComentario() {
    comment_form.addEventListener("submit", async (e) => {
        e.preventDefault()

        //Usamos otra funcion que valida si el comentario enviado es o no vacio
        const approved = validarComentario_caracteres2()
        if (!approved) {
            return
        }
        //Guardamos el commentario quitando espacios sobrantes
        const text = e.target[0].value.trim()


        //Peticion para envio del comentario al servidor
        const response = await fetch(comment_form.action, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                comentario: {
                    id_img: id_img,
                    texto: text
                }
            })
        })

        //Una vez recibido los datos desde el servidor via res.json, formatea y renderiza el nuevo comentario en la imagen de la publicacion
        const newComment = await response.json();
        //Contenedor con texto predeterminado cuando una imagen no tiene comentarios
        const no_msg_text = document.querySelector(".no_msg_text")

        //En caso que el nuevo comentario sea el primero de la imagen de la publicacion, se elimina el texto predeterminado del contenedor
        if(no_msg_text){
            no_msg_text.textContent = ""
        }

        const div_comments_content = document.querySelector(".contenido")
        const img_comments = document.querySelector(".comentarios")

        const div_comentario_usuario = document.createElement("div")
        div_comentario_usuario.className = "comentario_usuario bg-blue-200 rounded-[1vw] mb-5 pl-3 pr-4 pt-2 pb-4 w-fit"

        const div_comment_options = document.createElement("div")
        div_comment_options.className = "comment_options relative"

        const svg_tag = document.createElementNS("http://www.w3.org/2000/svg", "svg")
        svg_tag.classList.toggle("w-5")
        svg_tag.classList.toggle("absolute")
        svg_tag.classList.toggle("-right-4")
        svg_tag.classList.toggle("hover:cursor-pointer")
        svg_tag.classList.toggle("hover:w-6")
        svg_tag.setAttribute("viewBox", "0 0 16 16")

        const path_tag = document.createElementNS("http://www.w3.org/2000/svg", "path")
        path_tag.setAttribute("fill", "#4f46e5")
        path_tag.setAttribute("d", "M9.5 13a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0")

        const input_idComentario = document.createElement("input")
        input_idComentario.type = "hidden"
        input_idComentario.id = newComment.idComentario
        input_idComentario.name = "idComentario"

        const input_idUsuarioComentario = document.createElement("input")
        input_idUsuarioComentario.type = "hidden"
        input_idUsuarioComentario.id = newComment.idUsuarioComentario
        input_idComentario.name = "idUsuarioComentario"

        const h1_nombre_usuario = document.createElement("h1")
        h1_nombre_usuario.className = "nombre_usuario font-bold"
        h1_nombre_usuario.textContent = newComment.nombre_usuario

        const h1_texto = document.createElement("h1")
        h1_texto.className = "texto"
        h1_texto.textContent = newComment.comment_text

        svg_tag.appendChild(path_tag)
        div_comment_options.appendChild(svg_tag)
        div_comentario_usuario.appendChild(div_comment_options)
        div_comentario_usuario.appendChild(input_idComentario)
        div_comentario_usuario.appendChild(input_idUsuarioComentario)
        div_comentario_usuario.appendChild(h1_nombre_usuario)
        div_comentario_usuario.appendChild(h1_texto)
        div_comments_content.appendChild(div_comentario_usuario)
        
        //Actualizamos las opciones disponibles en todos los comentarios incluyendo el nuevo
        comment_options = document.querySelectorAll(".comment_options")

        const new_post_comments = document.querySelectorAll(".comentario_usuario")

        post_comments = new_post_comments

        denunciarComentario_option()


        if (div_comments_content.childNodes.length >= 6) {
            img_comments.querySelector(".div_comment_submit").classList.replace("top-200", "bottom-0")
        }

        document.querySelector(".comment_text #comment_input").value = ""
    })
}

if (document.querySelector(".contenido").childNodes.length >= 6) {
    document.querySelector(".comentarios").querySelector(".div_comment_submit").classList.replace("top-200", "bottom-0")
}

//Funcion para validar un comentario
function validarComentario_caracteres1() {
    //Si la cantidad de caracteres es igual al maximo permitido(1000)
    //se agregan estilos al textarea
    //aparece un mensaje debajo indicando al usuario que llegó al limite de caracteres permitido
    if (comment_input.value.length == 1000) {
        if (!textarea_styles) {
            textarea_styles = ["border-2", "border-red-600"]
            textarea_styles.forEach(style => {
                comment_input.classList.toggle(style)
            })
            limit_msg = document.createElement("p")
            limit_msg.classList.toggle("text-red-600")
            limit_msg.classList.toggle("font-bold")
            limit_msg.textContent = "Limite de caracteres alcanzado"
            document.querySelector(".comment_text").appendChild(limit_msg)
        }
    } else {
        //Quitamos las clases y el mensaje si la cantidad de caracteres en un comentario es menor al limite
        if (textarea_styles) {
            textarea_styles.forEach(style => {
                comment_input.classList.remove(`${style}`)
            })
            textarea_styles = undefined
            document.querySelector(".comment_text").removeChild(limit_msg)
            limit_msg = undefined
        }
    }
}

//Funcion para validar si un comentario es o no vacio
function validarComentario_caracteres2() {
    //Comprueba si el comentario es totalmente vacio, si contiene unicamente saltos de linea, o caracteres en blanco por ejemplo -> "  "
    if (comment_input.value.length == 0 || (/^\n+$/).test(comment_input.value) || (/^\s*$/).test(comment_input.value)) {
        //Si el comentario es vacio, aplicamos las mismas clases pero con otro mensaje
        if (!textarea_styles) {
            textarea_styles = ["border-2", "border-red-600"]
            textarea_styles.forEach(style => {
                comment_input.classList.toggle(style)
            })
            limit_msg = document.createElement("p")
            limit_msg.classList.toggle("text-red-600")
            limit_msg.classList.toggle("font-bold")
            limit_msg.textContent = "No se puede enviar un mensaje vacio!!!"
            document.querySelector(".comment_text").appendChild(limit_msg)
            return false
        }
    } else {
        //Quitamos las clases y el mensaje si el comentario no es vacio
        if (textarea_styles) {
            textarea_styles.forEach(style => {
                comment_input.classList.remove(`${style}`)
            })
            textarea_styles = undefined
            document.querySelector(".comment_text").removeChild(limit_msg)
            limit_msg = undefined
        }
        return true
    }
}

let selected = usuarioPuntaje;

stars.forEach((star, index) => {
    const svgHueca = star.querySelectorAll("svg")[0];
    const svgRellena = star.querySelectorAll("svg")[1];

    svgHueca.addEventListener("mouseover", () => {
        pintarEstrellas(index + 1);
    });

    star.addEventListener("mouseout", (e) => {
        if (!star.contains(e.relatedTarget)) {
            pintarEstrellas(selected);
        }
    });

    star.addEventListener("click", () => {
        selected = index + 1;
        pintarEstrellas(selected);
        enviarValorizacion(selected)

        text_valorizacion.textContent = "Imagen valorizada" 
    });
});

function pintarEstrellas(n) {
    stars.forEach((star, i) => {
        const svgHueca = star.querySelectorAll("svg")[0];
        const svgRellena = star.querySelectorAll("svg")[1];

        if (i < n) {
            svgHueca.classList.add("hidden");
            svgRellena.classList.remove("hidden");
        } else {
            svgHueca.classList.remove("hidden");
            svgRellena.classList.add("hidden");
        }
    });
}

function enviarValorizacion(stars) {

    fetch(window.location.href, {
        method: "post",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            valorizacion: {
                id_img: id_img,
                puntaje: stars
            }
        })
    })
        .then(res => res.json())
        .then(data => {
            if (data.cantValorizaciones) {
                cant_valorizaciones.textContent = data.cantValorizaciones
            }

            prom_valorizacion.innerHTML = ""

            for (let i = 0; i < Math.round(data.prom_valorizacion); i++) {
                prom_valorizacion.textContent += "⭐"
            }

        })

}

async function marcarInteresImagen(form_marcarInteres, btnMarcarInteres){

    try {
        const res = await fetch(form_marcarInteres.action, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        })

        const { msj_confirmacion } = await res.json()
        let tipo_msj

        if(msj_confirmacion === "Marcaste tu interes en la imagen, se lo notificaremos al autor"){
            tipo_msj = 'interesMarcado'
            display_msj(tipo_msj)
            btnMarcarInteres.textContent = "Interesado"

        } else if (msj_confirmacion === "Retiraste tu interes en la imagen") {
            tipo_msj = 'interesRetirado'
            display_msj(tipo_msj)
            btnMarcarInteres.textContent = "Me interesa"
        }


    } catch (error) {
        console.error(
            `ERROR AL MARCAR O RETIRAR INTERES EN LA IMAGEN --> ${error}`
        )
    }
    
}

/*
for(const c of post_comments){
    
    let div_btnDenuncia

    const id_comentario = c.id
    const comment_options = c.querySelector(".comment_options")
    const svgItem = c.querySelector("svg")

    svgItem.addEventListener("click", () => {

    })

}
*/
//Funcion que despliega opciones disponibles para todos los comentarios(de momento denuncia) NO SE TENDRÁ EN CUENTA PARA LA ENTREGA PARCIAL 

function denunciarComentario_option() {
    
    for (const c of post_comments) {

        let div_btnDenuncia
        div_btnDenuncia = document.createElement("div")
        div_btnDenuncia.className = "options hidden bg-white absolute text-center top-6 left-13 z-10 w-45 p-[3px] hover:bg-orange-400"

        const id_comentario = c.querySelector('input[type="hidden"]').id
        const comment_options = c.querySelector(".comment_options")
        const svgItem = c.querySelector("svg")
        const front_nombreUsuario = c.querySelector(".nombre_usuario").textContent.trim()
        const idUsuarioPost = parseInt(document.querySelector(".img_content").querySelector('input[name="idUsuarioImagen"]').value)
        const idUsuarioComentario = parseInt(c.querySelector('input[name="idUsuarioComentario"]').id)
        console.log(idUsuarioComentario)
        console.log(idUsuarioPost)
        console.log(id_comentario)

        svgItem.addEventListener("click", () => {

            //Si el nombre del usuario en sesion es igual al del autor de la imagen quien escribió el comentario, Bloquea el boton para denunciar el comentario
            /*if((front_nombreUsuario !== back_nombreUsuario ) && usuario_en_sesion){
                crear_btnDenuncia(div_btnDenuncia, comment_options, id_comentario, c)
            } else {
                if(front_nombreUsuario === back_nombreUsuario){

                    display_msj("denuncia_a_si_mismo")

                } else if (!usuario_en_sesion){

                    display_msj("usuario_anonimo_detectado")

                }
            }*/

            crear_btnDenuncia(div_btnDenuncia, comment_options, id_comentario, c, front_nombreUsuario, idUsuarioPost, idUsuarioComentario)
        })
    }
}

function crear_btnDenuncia(div_btnDenuncia, comment_options, id_comentario, c, front_nombreUsuario, idUsuarioPost, idUsuarioComentario){

    let post_img_url = document.querySelector(".img_content").querySelector('input[type="hidden"]').id
    form_action_url = `/post/${post_img_url}/${id_comentario}/verificarComentarioDenunciado`

    if(!c.querySelector(".options")){   
        const form = document.createElement("form")
        form.action = form_action_url
        form.method = "get"
        form.name = "form_denunciarComentario"
        form.id = "form_denunciarComentario"
        
        const label = document.createElement("label")
        label.for = "btn_denunciarComentario"
    
        const btn_denunciarComentario = document.createElement("button")
        btn_denunciarComentario.type = "submit"
        btn_denunciarComentario.className = "hover:cursor-pointer"
        btn_denunciarComentario.textContent = "Denunciar comentario"

        form.addEventListener("submit", (e) => {
            e.preventDefault()


           if((front_nombreUsuario === back_nombreUsuario)){
                display_msj("denuncia_a_si_mismo")
            } else if (!usuario_en_sesion){
                display_msj("usuario_anonimo_detectado")
            } else if (idUsuarioPost === idUsuarioComentario){
                display_msj("comentario_autor")
            } else {
                verificarComentario(form, c, id_comentario)
            }
        })

        comment_options.appendChild(div_btnDenuncia)
        div_btnDenuncia.appendChild(form)
        form.appendChild(label)
        label.appendChild(btn_denunciarComentario)
    }

    if(div_btnDenuncia.classList.contains("hidden")){
        mostrar_btnDenunciar(div_btnDenuncia)
    } else {
        ocultar_btnDenunciar(div_btnDenuncia)
    }
}

function mostrar_btnDenunciar(div_btnDenuncia){
    div_btnDenuncia.classList.remove("hidden")
    div_btnDenuncia.classList.add("block")
}

function ocultar_btnDenunciar(div_btnDenuncia){
    div_btnDenuncia.classList.remove("block")
    div_btnDenuncia.classList.add("hidden")
}

async function verificarComentario(form, comentario, id_comentario){
    try {
        const res = await fetch(form.action, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        })

        const { msj_confirmacion } = await res.json()
        let tipo_msj

        if(msj_confirmacion === 'El autor no puede denunciar'){
            tipo_msj = 'autorNoDenuncia'
            display_msj(tipo_msj)
        } else if (msj_confirmacion === 'Ya denunciaste este comentario') {
            tipo_msj = 'denunciaComentarioExistente'
            display_msj(tipo_msj)
        } else {
            div_denuncia(div_crearDenuncia_comentario, comentario, id_comentario)
            abrirDenuncia()
        }
    } catch (error) {
        console.error(
            `ERROR AL VERIFICAR DENUNCIA AL COMENTARIO --> ${error}`
        )
    }
    /*
            if (
                msj_confirmacion === 'NO EXISTE DENUNCIA HACIA EL COMENTARIO POR PARTE DEL USUARIO'
            ) {
                div_denuncia(div_crearDenuncia_comentario, comentario, id_comentario)
                abrirDenuncia()
                //postDenuncia = post
            } else if (msj_confirmacion === 'YA DENUNCIASTE ESTE COMENTARIO') {
                tipo_msj = 'denunciaComentarioExistente'
                display_msj(tipo_msj)
            }
    */
}

function div_denuncia(div_crearDenuncia_comentario, comentario, id_comentario){
    const form_denunciarComentario = div_crearDenuncia_comentario.querySelector("form")

    const div_content1 = div_crearDenuncia_comentario.querySelector(".div_content1")
    const div_content2 = div_crearDenuncia_comentario.querySelector(".div_content2")

    const btn_realizarDenuncia = div_content1.querySelector("#realizarDenuncia")
    const btn_cancelarDenuncia = div_content1.querySelector("#cancelarDenuncia")

     if(div_content1.classList.contains("hidden")){
        div_content1.classList.remove("hidden")
        div_content1.classList.add("block")
    }

    if(div_content2.classList.contains("block")){
        div_content2.classList.remove("block")
        div_content2.classList.add("hidden")
    }

    btn_realizarDenuncia.addEventListener("click", (e) => {
        div_content1.classList.remove("block")
        div_content1.classList.add("hidden")

        div_content2.classList.remove("hidden")
        div_content2.classList.add("block")
    })

    btn_cancelarDenuncia.addEventListener("click", cerrarDenuncia)

    const btn_confirmarDenuncia = div_content2.querySelector("#confirmarDenuncia")
    const btn_cancelarDenuncia2 = div_content2.querySelector("#cancelarDenuncia2")
    const btn_retroceder = div_content2.querySelector("#volver")

    form_denunciarComentario.addEventListener("submit", (e) => {
            
        e.preventDefault()
        denunciarComentario(comentario, form_denunciarComentario, div_crearDenuncia_comentario, div_content2, div_content1, id_comentario)
    })

    btn_cancelarDenuncia2.addEventListener("click", cerrarDenuncia)

    btn_retroceder.addEventListener("click", (e) => {
        div_content2.classList.remove("block")
        div_content2.classList.add("hidden")

        div_content1.classList.remove("hidden")
        div_content1.classList.add("block")
    })
}

function abrirDenuncia(){
    div_crearDenuncia_comentario.classList.remove("hidden")
    div_crearDenuncia_comentario.classList.add("block")
}

function cerrarDenuncia(){
    div_crearDenuncia_comentario.classList.remove("block")
    div_crearDenuncia_comentario.classList.add("hidden")
}

async function denunciarComentario(comentario, form_denunciarComentario, div_crearDenuncia_comentario, div_content2, div_content1, id_comentario){
    const motivoDenuncia = form_denunciarComentario.querySelector("select").value
    const descripcionDenuncia = form_denunciarComentario.querySelector('textarea').value

    const data = {
        motivo: motivoDenuncia,
        descripción: descripcionDenuncia,
        _id_comentario: id_comentario
    }
    
    try {
        const res = await fetch(form_denunciarComentario.action, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ data })
        })

        const { msj_denunciaExitosa } = await res.json()

        const div_content2_aux = div_content2.innerHTML
        div_content2.innerHTML = ''

        let msj = document.createElement('h1')
        msj.textContent = msj_denunciaExitosa

        let div_btn_cerrarDiv = document.createElement('div')
        div_btn_cerrarDiv.className = 'flex justify-center items-center mt-5'

        let label_cerrarDiv = document.createElement('label')
        label_cerrarDiv.for = 'cerrarDivDenuncia'

        let btn_cerrarDiv = document.createElement('button')
        btn_cerrarDiv.type = 'button'
        btn_cerrarDiv.className ='border hover:text-white hover:font-bold hover:bg-red-600 px-2 py-1 cursor-pointer'
        btn_cerrarDiv.id = 'cerrarDivDenuncia'
        btn_cerrarDiv.name = 'cerrarDivDenuncia'
        btn_cerrarDiv.textContent = 'Salir'

        div_content2.appendChild(msj)
        div_content2.appendChild(div_btn_cerrarDiv)
        div_btn_cerrarDiv.appendChild(label_cerrarDiv)
        label_cerrarDiv.appendChild(btn_cerrarDiv)

        btn_cerrarDiv.addEventListener('click', e => {

            form_denunciarComentario.querySelector("select").value = "Contenido sexual explícito o desnudos"
            form_denunciarComentario.querySelector("textarea").value = ""

            div_content2.innerHTML = div_content2_aux

            div_content2.classList.remove("block")
            div_content2.classList.toggle("hidden")

            div_content1.classList.remove("hidden")
            div_content1.classList.toggle("block")

            div_crearDenuncia_comentario.classList.remove("block")
            div_crearDenuncia_comentario.classList.add("hidden")
        })
    } catch (error) {
        console.error(`ERROR AL DENUNCIAR COMENTARIO --> ${error}`)
    }
}

function display_msj(tipo_msj){
    let div_msj = document.createElement('div')

    if(tipo_msj === 'autorNoDenuncia'){
        div_msj.className = 'mb-3 bg-red-600 px-5 py-2 font-bold'
        div_msj.textContent = 'El autor no puede denunciar'
    } else if (tipo_msj === 'denunciaComentarioExistente') {
        div_msj.className = 'mb-3 bg-red-600 px-5 py-2 font-bold'
        div_msj.textContent = 'Ya denunciaste este comentario'
    } else if (tipo_msj === "denuncia_a_si_mismo"){
        div_msj.className = 'mb-3 bg-red-600 px-5 py-2 font-bold'
        div_msj.textContent = 'No puedes denunciar tu propio comentario'
    } else if (tipo_msj === "usuario_anonimo_detectado"){
        div_msj.className = 'mb-3 bg-red-600 px-5 py-2 font-bold'
        div_msj.textContent = 'Debes iniciar sesion para denunciar un comentario'
    } else if (tipo_msj === "comentario_autor"){
        div_msj.className = 'mb-3 bg-red-600 px-5 py-2 font-bold'
        div_msj.textContent = 'No se puede denunciar un comentario del propio autor'
    } else if (tipo_msj === 'interesMarcado'){
        div_msj.className = "mb-3 bg-green-600 px-5 py-2 font-normal"
        div_msj.textContent = "Marcaste tu interés en la imagen, se lo notificaremos al autor"        
    } else if (tipo_msj === 'interesRetirado'){
        div_msj.className = "mb-3 bg-red-600 px-5 py-2 font-normal"
        div_msj.textContent = "Retiraste tu interés en la imagen"
    } else if (tipo_msj === "en_negociacion"){
        div_msj.className = "mb-3 bg-red-600 px-5 py-2 font-normal"
        div_msj.textContent = "No puedes retirar tu interes, debes llegar a un acuerdo con el autor"
    } else if (tipo_msj === "descartado"){
        div_msj.className = "mb-3 bg-red-600 px-5 py-2 font-normal"
        div_msj.textContent = "No llegaste a un acuerdo con el autor"
    } else if (tipo_msj === "acordado"){
        div_msj.className = "mb-3 bg-green-600 px-5 py-2 font-normal"
        div_msj.textContent = "Ya llegaste a un acuerdo con el autor"
    }

    let posición_msj = document.body.querySelector('.msj')

    posición_msj.appendChild(div_msj)

    //Dispara el mensaje creado y desaparece luego de 4 segundos
    let cont = 4

    const msj_temporizador = setInterval(() => {
        if (cont > 0) {
            cont--
        } else {
            clearInterval(msj_temporizador)

            posición_msj.removeChild(div_msj)
        }
    }, 1000)
}