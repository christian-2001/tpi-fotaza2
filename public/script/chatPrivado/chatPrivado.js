const divMensajes = document.querySelector(".mensajes")
const form_mensaje = document.forms["form_mensaje"]
const div_confirmarAccion = document.querySelectorAll(".confirmarAccion")
const div_panel = document.querySelector(".panel")
const div_estadoInteres = document.querySelector(".estadoInteres")
const formAcordado = document.forms["formAcordado"]
const formDescartado = document.forms["formDescartado"]
const btnAcordado = document.querySelector("#btnAcordado")
const btnDescartado = document.querySelector("#btnDescartado")
const div_inputMensaje = document.querySelector(".inputMensaje")
const msj_textArea = div_inputMensaje.querySelector("textarea")
const btn_enviarMensaje = div_inputMensaje.querySelector("button")
let temporizador

if(formAcordado && btnAcordado && div_confirmarAccion){
    configurarConfirmacion(formAcordado, btnAcordado, div_confirmarAccion[0]);
    configurarConfirmacion(formDescartado, btnDescartado, div_confirmarAccion[1]);
}

document.addEventListener("DOMContentLoaded", () => {
    if(divMensajes.querySelectorAll(".mensajeUsuario").length > 0){
        
        actualizarChat()
    }
})

form_mensaje.addEventListener("submit", (e) => {
    e.preventDefault()

    enviarMensaje(form_mensaje, divMensajes)
})

async function enviarMensaje(form_mensaje, divMensajes){
    
    const textArea = form_mensaje.querySelector("textarea")
    const textAreaContent = textArea.value.trim()

    const res = await fetch(form_mensaje.action, {
        method: "POST", 
        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({ textAreaContent })
    })
    const { objResult } = await res.json()
        
    const div_mensajeUsuario = document.createElement("div")
    div_mensajeUsuario.className = "mensajeUsuario flex flex-col items-end my-4"

    const input_hidden = document.createElement("input")
    input_hidden.type = "hidden"
    input_hidden.id = objResult.id_mensaje

    const div_nombreUsuario = document.createElement("div")
    div_nombreUsuario.className = "nombreUsuario text-gray-500"
    const p_nombreUsuario = document.createElement("p")
    p_nombreUsuario.textContent = objResult.nombreUsuario

    const msj = document.createElement("div")
    msj.className = "msj max-w-[600px] mt-2 py-2 px-3 bg-orange-200 text-left rounded-xl"
    
    const p_msj = document.createElement("p")
    p_msj.textContent = objResult.nuevoMensaje

    divMensajes.appendChild(div_mensajeUsuario)
    div_mensajeUsuario.appendChild(input_hidden)
    div_mensajeUsuario.appendChild(div_nombreUsuario)
    div_nombreUsuario.appendChild(p_nombreUsuario)
    div_mensajeUsuario.appendChild(msj)
    msj.appendChild(p_msj)

    textArea.value = ""

    divMensajes.scrollTo({ top: divMensajes.scrollHeight, behavior: "smooth" });
}

function configurarConfirmacion(form, btnAbrir, div) {
    btnAbrir.addEventListener("click", () => {
        div.classList.remove("hidden")
    });

    div.querySelector("#cancelar").addEventListener("click", () => {
        div.classList.add("hidden");
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();       
        marcarEstado(form, div);
    });
}

async function marcarEstado(form, div){
    
    const res = await fetch(form.action, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        }
    })

    const { objResult } = await res.json()

    const div_resultado = document.createElement("div")
    div_resultado.className = "flex-1 flex flex-col text-wrap border-b border-gray-300 px-5 py-10 text-xl bg-white w-full"
            
    const p_textoInteres = document.createElement("p")
    p_textoInteres.className = "text-gray-700 text-center px-20 mt-5 font-semibold"
    p_textoInteres.textContent = "Estado del interés"

    const resultadoInteres = document.createElement("p")
    resultadoInteres.className = (objResult.estadoAcuerdo ? "text-green-700" : "text-red-700") + " text-center mt-20 font-semibold"
    resultadoInteres.textContent = objResult.estadoAcuerdo ? "Llegaste a un acuerdo con el usuario interesado" : "No hubo acuerdo con el usuario interesado"

    div_resultado.appendChild(p_textoInteres)
    div_resultado.appendChild(resultadoInteres)
    div_panel.replaceChild(div_resultado, div_estadoInteres)

    desactivarBotones(msj_textArea, btn_enviarMensaje)

    div.classList.add("hidden")
}

async function buscarMensajesNuevos(){
    
    const id_interes = document.querySelector('input[type="hidden"]').id
    const div_mensajes = document.querySelector(".mensajes")
    let id_ultimo_mensaje = div_mensajes.lastChild.querySelector("input").id
    console.log(id_ultimo_mensaje)
    
    try {
        const res = await fetch(`/chat/${id_interes}/mensajes?despues=${id_ultimo_mensaje}`)

        const { mensajes, estadoInteres } = await res.json()
        
        if(mensajes.length > 0){
            mensajes.forEach(m => {
                const mi_mensaje = parseInt(div_mensajes.querySelector("input").id) === m.id_usuario
                const div_mensaje_usuario = document.createElement("div")
                div_mensaje_usuario.className = `mensajeUsuario ${mi_mensaje ? "items-end" : "items-start"} flex flex-col my-4`
                
                const input_hidden = document.createElement("input")
                input_hidden.type = "hidden"
                input_hidden.id = m.id_mensaje

                const div_nombreUsuario = document.createElement("div")
                div_nombreUsuario.className = "nombreUsuario text-gray-500"

                const p_nombreUsuario = document.createElement("p")
                p_nombreUsuario.textContent = m.nombreUsuario

                const div_mensaje_contenido = document.createElement("div")
                div_mensaje_contenido.className = "msj max-w-[600px] mt-2 py-2 px-3 bg-orange-200 text-left rounded-xl"

                const p_mensaje_contenido = document.createElement("p")
                p_mensaje_contenido.textContent = m.contenido

                div_mensaje_usuario.appendChild(input_hidden)
                div_mensaje_usuario.appendChild(div_nombreUsuario)
                div_nombreUsuario.appendChild(p_nombreUsuario)
                div_mensaje_usuario.appendChild(div_mensaje_contenido)
                div_mensaje_contenido.appendChild(p_mensaje_contenido)
                div_mensajes.appendChild(div_mensaje_usuario)

                divMensajes.scrollTo({ top: divMensajes.scrollHeight, behavior: "smooth" });
            })
        }
        
        if(estadoInteres === "finalizado"){
            debugger;
            desactivarBotones(msj_textArea, btn_enviarMensaje)
            return
        }
    } catch (error) {
        console.error("Error al cargar mensajes obtenidos:", error);
    }
    
    actualizarChat()
}

async function actualizarChat(){
    
    temporizador = setTimeout(buscarMensajesNuevos, 5000) 
}

function desactivarBotones(msj_textArea, btn_enviarMensaje){
    msj_textArea.disabled = true
    msj_textArea.placeholder = "Este chat fue finalizado"
    msj_textArea.value = ""

    btn_enviarMensaje.disabled = true
}