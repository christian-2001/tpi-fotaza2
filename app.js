import express from "express"
import session from "express-session";
import 'dotenv/config';
import validadorRoutes from "./routes/validadorRoutes.js"
import IndexRoutes from "./routes/IndexRoutes.js"
import ProfileRoutes from "./routes/ProfileRoutes.js"
import loginRoutes from "./routes/loginRoutes.js"
import registrerRoutes from "./routes/registrer.js"
import postRoutes from "./routes/postRoutes.js"
import UserPostRoutes from "./routes/UserPostRoutes.js"
import imageRoutes from "./routes/imageRoutes.js"
import notificacionesRoutes from "./routes/notificacionesRoutes.js"
import chatRoutes from "./routes/chatRoutes.js"
import { authUserHome, esValidador } from "./middleware/auth.js";
import { db_conexion } from "./models/index.js";

const app = express()
const port = process.env.PORT || 3000

app.use(express.urlencoded({ extended: true }));

app.use(express.json({ limit: "15mb" }))

app.use(express.static("public"))

app.use(session({
    secret: process.env.SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 24 * 60 * 60 * 1000, // 24 horas
        httpOnly: true,
        sameSite: "lax",
    }
}))

app.set("view engine", "pug")
app.set("views", "./views")


app.use("/login", loginRoutes)

app.use("/registrarse", registrerRoutes)

app.use("/", authUserHome, IndexRoutes)

app.use("/usuarioPerfil", authUserHome, ProfileRoutes)

app.use("/subirPost", authUserHome, postRoutes)

/*app.use("/editarPost", authUserHome, postRoutes)

app.use("/borrarPost", authUserHome, postRoutes)*/

app.use("/usuarioPost", authUserHome, postRoutes)

app.use("/post", authUserHome, UserPostRoutes)

app.use("/imagen", authUserHome, imageRoutes)

app.use("/chat", authUserHome, chatRoutes)

app.use("/notificaciones", authUserHome, notificacionesRoutes)

app.use("/validador", authUserHome, esValidador, validadorRoutes)


db_conexion()
    .then(() => {
        app.listen(port, (err) => {
            if (err) {
                console.error("Inicio del servidor fallido:", err)
                return;
            }
            console.log(`El servidor se encuentra en el puerto ${port}`)
        })
    })
    .catch((err) => {
        console.error("Error al sincronizar con la base de datos:", err)
    })

/*
try {
    app.listen(port, (err) => {
        if (err) {
            console.error("Inicio del servidor fallido:", err)
            return;
        }
        console.log(`El servidor se encuentra en el puerto ${port}`)
    })
} catch (error) {
    console.error("Error al sincronizar con la base de datos:", err)
}
*/