const img_options = document.getElementById("img_options")
//El input de tipo "file" dentro del formulario
const img_file = document.getElementById("img_file");

//La leyenda "Vista previa:" que se mostrara al cargar imagenes
const preview_text = document.getElementById("preview_text")

//Contenedor donde muestra un adelanto de la o las imagenes antes de ser publicadas
const img_preview = document.getElementById("preview")
    
let posición_msj = document.body.querySelector(".msj")

const form = document.forms[0]

const div_img_container_edit = document.querySelectorAll(".div_img_container")
for (const imgEdit of div_img_container_edit){

    let btnQuitarImagen = imgEdit.querySelector("button")

    btnQuitarImagen.addEventListener("click", () => {
        if(btnQuitarImagen.disabled !== true){
            quitarImagen(imgEdit.id)
        }
    })
}


form.addEventListener("submit", enviarFormulario)

let cont_imgs = 0
//

//Cuando el input de tipo "file" cambie, comienza a renderizar las imagenes
img_file.addEventListener("change", (event) => {
    const files = event.target.files
    if (files.length) {
        manejarImagenes(files, event)
    }
})

//Funcion que crea una etiqueta "img" por cada imagen que seleccione el usuario,
//En cada etiqueta 
function manejarImagenes(files, event) {
    
    for (const file of files) {
        cont_imgs++
        const div_img_container = document.createElement("div")
        const div_img = document.createElement("div")
        const img = document.createElement("img")
        const btn_eliminar = document.createElement("button")
        const img_etiquetas = document.createElement("input")

        div_img_container.id = file.name.split(".")[0]
        div_img_container.className = "div_img_container flex flex-col"
        div_img.className = "imagen relative"

        //img.file = file
        //------------------------ Aplicamos estilos al contenedor de imagenes ------------------------
        img_preview.classList.toggle("p-2")
        img_preview.classList.replace("hidden", "block")
        //------------------------ Aplicamos estilos al contenedor de imagenes ------------------------

        img.className = "w-full"
        img.id = "img_loaded"
        div_img_container.appendChild(div_img)
        div_img.appendChild(img)

        //Se adjuntan las imagenes al contenedor

        btn_eliminar.type = "button"
        btn_eliminar.id = `img${cont_imgs}`
        btn_eliminar.className = "mt-2 bg-white hover:bg-red-500 hover:text-white hover:font-bold cursor-pointer"
        
        btn_eliminar.onclick = () => quitarImagen(div_img_container.id)
        btn_eliminar.textContent = "Quitar Imagen"

        img_etiquetas.type = "text"
        img_etiquetas.id = `img${cont_imgs}_etiquetas`
        img_etiquetas.name = "etiquetasImg"
        img_etiquetas.className = "bg-white w-full text-[15px] mt-2 p-1"
        img_etiquetas.placeholder = "Agregar etiquetas (entre 1 y 7, y un maximo de 25 caracteres cada una)"
        //class="bg-white w-full text-[15px] mt-2 p-1"

        //============================================= LICENCIA Y TEXTO PERSONALIZADO ===========================================================================
        const div_licencia = document.createElement("div") // Contenedor con inputs (checkbox y text) para la Licencia y Texto personalizado respectivamente
        const div_checkboxs = document.createElement("div") //Contenedor con checkboxs y label respectivos para "Licencia" y "Texto personalizado"

        const div_checkLabel_licencia = document.createElement("div") //Contenedor con checkbox y label para "Licencia"
        const check_licencia = document.createElement("input") // Input checkbox para Licencia
        const label_licencia = document.createElement("label") // Label alineado horizontalmente con el checkbox

        const div_checkLabel_texto_personalizado = document.createElement("div") //Contenedor con checkbox y uno de los labels para "Texto Personalizado"
        const check_texto_personalizado = document.createElement("input") // Checkbox para el label correspondiente a "Texto Personalizado"
        const labelCheck_texto_personalizado = document.createElement("label") // Label anexado con el input checkbox para "Texto personalizado"
        const label_inputText_texto_personalizado = document.createElement("label") // Label anexado con el input text para "Texto personalizado"
        const inputText_texto_personalizado = document.createElement("input") // Input text para Texto personalizado


        div_licencia.className = "div_licencia bg-white p-4 items-center mt-2 text-wrap"
        div_checkboxs.className = "licencia flex flex-col gap-2 w-100"

        div_checkLabel_licencia.className = "item_licencia flex gap-2"
        check_licencia.type = "checkbox"
        check_licencia.id = "checkbox_licencia"
        check_licencia.name = "checkbox_licencia"
        check_licencia.value = "checkbox_licencia"

        label_licencia.className = "font-bold"
        label_licencia.for = "checkbox_licencia"
        label_licencia.textContent = "Copyright"

        div_checkLabel_texto_personalizado.className = "item_texto_personalizado flex gap-2"
        check_texto_personalizado.type = "checkbox"
        check_texto_personalizado.disabled = "true"
        check_texto_personalizado.id = "check_texto_personalizado"
        check_texto_personalizado.name = "check_texto_personalizado"
        check_texto_personalizado.value = "check_texto_personalizado"

        labelCheck_texto_personalizado.for = "check_texto_personalizado"
        labelCheck_texto_personalizado.className = "font-bold text-gray-400"
        labelCheck_texto_personalizado.textContent = 'Texto Personalizado (hasta 25 caracteres) (Si usted deja la casilla vacía o no llena el siguiente campo, se generará la marca de agua con el texto "fotaza2" por defecto)'

        label_inputText_texto_personalizado.for = "inputText_texto_personalizado"

        inputText_texto_personalizado.type = "text"
        inputText_texto_personalizado.disabled = "true"
        inputText_texto_personalizado.id = "inputText_texto_personalizado"
        inputText_texto_personalizado.name = "inputText_texto_personalizado"
        inputText_texto_personalizado.className = "border px-1 mt-3 disabled:opacity-40 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:border-none w-full"
        inputText_texto_personalizado.placeholder = "Ingrese un texto para la marca de agua (Maximo 25 caracteres)"
        inputText_texto_personalizado.title = "Ingrese un texto para la marca de agua (Maximo 25 caracteres)"

        //============================================= LICENCIA Y TEXTO PERSONALIZADO ===========================================================================
        /*
            REFERENCIA PARA MÁS ADELANTE
            h1(class="text-gray-300 text-[80px] absolute inset-0 flex justify-center items-center") marca_de_agua
        */

        div_img_container.appendChild(btn_eliminar)
        div_img_container.appendChild(img_etiquetas)
        img_preview.appendChild(div_img_container)

        div_img_container.appendChild(div_licencia)
        div_licencia.appendChild(div_checkboxs)

        div_checkboxs.appendChild(div_checkLabel_licencia)
        div_checkLabel_licencia.appendChild(check_licencia)
        div_checkLabel_licencia.appendChild(label_licencia)

        div_checkboxs.appendChild(div_checkLabel_texto_personalizado)
        div_checkLabel_texto_personalizado.appendChild(check_texto_personalizado)
        div_checkLabel_texto_personalizado.appendChild(labelCheck_texto_personalizado)

        div_licencia.appendChild(label_inputText_texto_personalizado)
        div_licencia.appendChild(inputText_texto_personalizado)

        check_licencia.addEventListener("change", (e) => {
            if (check_licencia.checked) {
                check_texto_personalizado.removeAttribute("disabled")
                labelCheck_texto_personalizado.classList.remove("text-gray-400")
                const h1 = document.createElement("h1")
                h1.className = "font-[Arial] text-[30px] font-bold absolute inset-0 flex justify-center items-center opacity-70 text-white text-shadow-sm"
                h1.textContent = "fotaza2"
                div_img.appendChild(h1)
            } else {
                if (check_texto_personalizado.checked) {
                    check_texto_personalizado.checked = false
                    inputText_texto_personalizado.disabled = "true"
                    inputText_texto_personalizado.className = "border px-1 mt-3 disabled:opacity-40 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:border-none w-full"
                }
                check_texto_personalizado.disabled = "true"
                labelCheck_texto_personalizado.className = "font-bold text-gray-400"
                inputText_texto_personalizado.value = ""
                div_img.querySelector("h1").remove()
            }
        })

        check_texto_personalizado.addEventListener("change", (e) => {
            if (check_texto_personalizado.checked) {
                inputText_texto_personalizado.removeAttribute("disabled")
                inputText_texto_personalizado.classList.remove("disabled:opacity-40", "disabled:bg-gray-400", "disabled:cursor-not-allowed", "disabled:border-none")
                div_img.querySelector("h1").textContent = "insertar texto"
            } else {
                inputText_texto_personalizado.disabled = "true"
                inputText_texto_personalizado.className = "border px-1 mt-3 disabled:opacity-40 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:border-none w-full"
                inputText_texto_personalizado.value = ""
                div_img.querySelector("h1").textContent = "fotaza2"
            }
        })

        inputText_texto_personalizado.addEventListener("keyup", (e) => {

            if (!div_img_container.querySelector("h1")) {
                //h1(class="text-gray-300 text-[80px] absolute inset-0 flex justify-center items-center") marca_de_agua
                /*const h1 = document.createElement("h1")
                h1.className = "font-[Arial] text-[30px] font-bold absolute inset-0 flex justify-center items-center opacity-70 text-white text-shadow-sm"
                div_img.appendChild(h1)
                h1.textContent = inputText_texto_personalizado.value*/
            } else {
                div_img.querySelector("h1").innerHTML = ""
                div_img.querySelector("h1").textContent = inputText_texto_personalizado.value
            }
        })

        renderizarImagenes(img, file)
    }
    if(preview_text){
        preview_text.classList.replace("hidden", "block")
        preview_text.textContent = "Vista previa:"
    }


}

//Se guarda en el "src" de cada etiqueta "img", la informacion codificada en base64 de cada imagen seleccionada
function renderizarImagenes(img, file) {
    const reader = new FileReader()

    reader.onload = (e) => {
        img.src = e.target.result
    }

    reader.readAsDataURL(file)
}

function quitarImagen(div) {
    
    const div_img_container = document.getElementById(div)
    img_preview.removeChild(div_img_container)
    if (!img_preview.hasChildNodes()) {
        preview_text.innerHTML = ""
        img_preview.classList.remove("block")
        img_preview.classList.toggle("hidden")

        preview_text.classList.remove("block")
        preview_text.classList.toggle("hidden")
    }
}

function enviarFormulario(event) {
    event.preventDefault()
    
    const idPost = parseInt(document.querySelector("input").id)
    const titulo = document.getElementById("titulo").value
    const descripcion = document.getElementById("descripcion").value
    const imagenes = []
    let postEtiquetas = document.getElementById("etiquetas").value.trim()
    postEtiquetas = postEtiquetas.split(" ")
    if (img_preview.hasChildNodes()) {
        for (let a of img_preview.children) {
            const inputIdImg = a.querySelector('input[name="idImagen"]')

            const name = a.id

            let src

            let arrImgTags = a.querySelector('input[name="etiquetasImg"]').value.trim().split(" ")
   
            let divLicencia = a.querySelector(".licencia")

            let checkLicencia
            
            let checkTextoPersonalizado

            let input

            if(divLicencia){

                //Obtener div con checkbox y label para "Licencia"
                checkLicencia = divLicencia.querySelector(".item_licencia")
                
                //Obtener valor del checkbox de "Licencia"
                checkLicencia = checkLicencia.querySelector('input[type="checkbox"]').checked
                
                //Obtener div con checkbox y label para "Texto Personalizado"
                checkTextoPersonalizado = divLicencia.querySelector(".item_texto_personalizado")
                
                //Obtener valor del checkbox de "Texto Personalizado"
                checkTextoPersonalizado = checkTextoPersonalizado.querySelector('input[type="checkbox"]').checked
                
                //Obtener input del "Texto Personalizado"
                input = a.querySelector('input[name="inputText_texto_personalizado"]')
                
                //Obtener valor contenido en el input
                input = input.value
                if (checkLicencia) {
                    if(!checkTextoPersonalizado || input === ""){
                        console.log("campo vacio en texto personalizado")
                        input = "fotaza2"
                        console.log(input)
                    }
                }
            }

            src = a.querySelector("#img_loaded").src

            imagenes.push({
                idImg: inputIdImg ? parseInt(inputIdImg.value) : undefined,
                img_name: name,
                img_src: src,
                img_tags: arrImgTags,
                copyright: checkLicencia ? checkLicencia : false,
                customText: input
            })
        }
        const bodyData = {
            idPost: idPost,
            formTitle: titulo,
            formDescription: descripcion,
            formImages: imagenes,
            formPostTags: postEtiquetas,
        }
        
        if(form.id === "subirPost"){  

            
            fetch(form.action, {
                method: "post",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bodyData)
            })
            .then(async res => {
                const data = await res.json()
                if (!res.ok) {
                    const error = new Error("Datos inválidos")
                    error.errores = data.erroresPost || ["Ocurrió un error"]
                    throw error
                }
                return data
            })
            .then(data => {
                
                console.log("Publicación subida")
                
                sessionStorage.setItem("msj", data.msj)
                window.location.assign("/")
            })
            .catch((err) => {
                console.log("Error")
                const div_errores = document.querySelector(".erroresPost")
                const lista = div_errores.querySelector("ul")
                lista.innerHTML = ""
                
                const mensajes = err.errores || [err.message]
                mensajes.forEach(msg => {
                    const li = document.createElement("li")
                    li.className = "my-2 text-red-600 font-bold"
                    li.textContent = `(*)${msg}`
                    lista.appendChild(li)
                })

                div_errores.classList.remove("hidden")
                div_errores.scrollIntoView({ behavior: "smooth" }) 
            })

        } else if(form.id === "editarPost"){

            fetch(form.action, {
                method: "post",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bodyData)
            })
            .then(async res => {
                
                const data = await res.json()
                if (!res.ok) {
                    const error = new Error("Datos inválidos")
                    error.errores = data.erroresPost || ["Ocurrió un error"]
                    throw error
                }
                return data
            })
            .then(data  => {
                sessionStorage.setItem("msj", data.msj200Exito)
                window.location.assign("/usuarioPerfil/posts")
            })
            .catch((err) => {
                
                const div_errores = document.querySelector(".erroresPost")
                const lista = div_errores.querySelector("ul")
                lista.innerHTML = ""

                const mensajes = err.errores || [err.message]
                mensajes.forEach(msg => {
                    const li = document.createElement("li")
                    li.className = "my-2 text-red-600 font-bold"
                    li.textContent = `(*)${msg}`
                    lista.appendChild(li)
                })

                div_errores.classList.remove("hidden")
                div_errores.scrollIntoView({ behavior: "smooth" }) 
            })

        }
        /*
        .then(() => {
            window.location.assign("/")
        }).catch((err) => {
            console.error(err)
        })
        */
    } else {
        
        const bodyData = {
            idPost: !isNaN(idPost) ? idPost : undefined,
            formTitle: titulo,
            formDescription: descripcion,
            formImages: imagenes,
            formPostTags: postEtiquetas,
        }

        if(form.id === "subirPost"){  
            
            fetch(form.action, {
                method: "post",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bodyData)
            })
            .then(async res => {
                const data = await res.json()
                if (!res.ok) {
                    const error = new Error("Datos inválidos")
                    error.errores = data.erroresPost || ["Ocurrió un error"]
                    throw error
                }
                return data
            })
            .then(() => {
                
                console.log("Publicación subida")
            })
            .catch((err) => {
                
                const div_errores = document.querySelector(".erroresPost")
                const lista = div_errores.querySelector("ul")
                lista.innerHTML = ""

                const mensajes = err.errores || [err.message]
                mensajes.forEach(msg => {
                    const li = document.createElement("li")
                    li.className = "my-2 text-red-600 font-bold"
                    li.textContent = `(*)${msg}`
                    lista.appendChild(li)
                })

                div_errores.classList.remove("hidden")
                div_errores.scrollIntoView({ behavior: "smooth" }) 
            })

        } else if(form.id === "editarPost"){

            fetch(form.action, {
                method: "post",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bodyData)
            })
            .then(async res => {
                const data = await res.json()
                if (!res.ok) {
                    const error = new Error("Datos inválidos")
                    error.errores = data.erroresPost || ["Ocurrió un error"]
                    throw error
                } 
                return data
            })
            .then(data  => {
                sessionStorage.setItem("msj", data.msj200Exito)
                window.location.assign("/usuarioPerfil/posts")
            })
            .catch((err) => {
                
                const div_errores = document.querySelector(".erroresPost")
                const lista = div_errores.querySelector("ul")
                lista.innerHTML = ""

                const mensajes = err.errores || [err.message]
                mensajes.forEach(msg => {
                    const li = document.createElement("li")
                    li.className = "my-2 text-red-600 font-bold"
                    li.textContent = `(*)${msg}`
                    lista.appendChild(li)
                })

                div_errores.classList.remove("hidden")
                div_errores.scrollIntoView({ behavior: "smooth" }) 
            })
        }
    }
}

function display_msj(tipo_msj, data = undefined) {
    let div_msj = document.createElement("div")

    if (tipo_msj === "guardar_publicación_favoritos") {

        div_msj.className = "mb-3 bg-green-600 px-5 py-2 font-semibold"
        div_msj.textContent = "Publicación guardada en Favoritos"

    } 
    let posición_msj = document.body.querySelector(".msj")

    posición_msj.appendChild(div_msj)

    //Dispara el mensaje creado y desaparece luego de 4 segundos
    let cont = 4

    const msj_temporizador = setInterval(() => {

        if (cont > 0) {
            cont--;
        } else {
            clearInterval(msj_temporizador);

            posición_msj.removeChild(div_msj)
        }

    }, 1000);
}