import sequelize from "../db/config.js";
import { Comentario } from "./Comentario.js";
import { Etiqueta } from "./Etiqueta.js";
import { Imagen } from "./Imagen.js";
//import { Persona } from "./Persona.js";
import { Publicacion } from "./Publicacion.js";
import { Publicacion_Etiqueta } from "./Publicacion_Etiqueta.js";
import { Usuario } from "./Usuario.js";
import { Valorizacion } from "./Valorizacion.js";
import { Seguidores } from "./Seguidores.js";
import { Imagen_Etiqueta } from "./Imagen_Etiqueta.js";
import { Colección } from "./Colección.js";
import { Favoritos } from "./Favoritos.js";
import { Publicacion_Favoritos } from "./Publicacion_Favoritos.js";
import { Publicacion_Colecciones } from "./Publicacion_Colecciones.js";
import { Motivo } from "./Motivo.js";
import { DenunciaPublicacion } from "./DenunciaPublicacion.js";
import { DenunciaComentario } from "./DenunciaComentario.js";
import { Interes } from "./Interes.js";
import { Chat } from "./Chat.js";
import { Mensaje } from "./Mensaje.js";
import { Notificacion } from "./Notificacion.js";
/*
⁡⁢⁢⁢Relacion 1 a 1 con:
    HasOne -> un modelo tiene un elemento de otro modelo
    BelongsTo  -> un modelo le pertenece a otro modelo⁡
*/

/*
⁡⁣⁢⁣Relacion 1 a N con:
    HasMany -> un modelo tiene muchos elementos de otros modelos
    BelongsTo  -> un modelo le pertenece a otro modelo⁡
*/

/*
⁡⁢⁣⁣Relacion N a N con:
    HasMany -> un modelo tiene muchos elementos de otro modelo
    BelongsToMany -> un modelo pertenece a muchos elementos de otro modelo⁡
*/


//-------------------------------------------------------------------------------------
//⁡⁢⁢⁢𝗥𝗲𝗹𝗮𝗰𝗶𝗼𝗻𝗲𝘀 𝟭 𝗮 𝟭⁡

Usuario.hasOne(Favoritos, { foreignKey: "id_usuario"})

Interes.hasOne(Chat, { foreignKey: "id_interes" })
Chat.belongsTo(Interes, { foreignKey: "id_interes", as: "interes" });

//⁡⁣⁢⁣𝗥𝗲𝗹𝗮𝗰𝗶𝗼𝗻𝗲𝘀 𝟭 𝗮 𝗡⁡

Usuario.hasMany(Publicacion, { foreignKey: "id_usuario" })
Publicacion.belongsTo(Usuario, { foreignKey: "id_usuario" })

Usuario.hasMany(Colección, { foreignKey: "id_usuario"})
Colección.belongsTo(Usuario, { foreignKey: "id_usuario"})

/*Persona.hasMany(Usuario, { foreignKey: "id_persona" })
Usuario.belongsTo(Persona, { foreignKey: "id_persona" })*/

Publicacion.hasMany(Imagen, { foreignKey: "id_post" })
Imagen.belongsTo(Publicacion, { foreignKey: "id_post" })

Imagen.hasMany(Comentario, { foreignKey: "id_img" })
Comentario.belongsTo(Imagen, { foreignKey: "id_img" })

Usuario.hasMany(Comentario, { foreignKey: "id_usuario" })
Comentario.belongsTo(Usuario, { foreignKey: "id_usuario" })

Imagen.hasMany(Valorizacion, { foreignKey: "id_img" })
Valorizacion.belongsTo(Imagen, { foreignKey: "id_img"})

Usuario.hasMany(Valorizacion, { foreignKey: "id_usuario"})
Valorizacion.belongsTo(Usuario, { foreignKey: "id_usuario"})

Interes.belongsTo(Usuario, { foreignKey: "id_interesado", as: "interesado"})
Interes.belongsTo(Usuario, { foreignKey: "id_autor", as: "autor"})

Imagen.hasMany(Interes, { foreignKey: "id_img"})
Interes.belongsTo(Imagen, { foreignKey: "id_img"})

Notificacion.belongsTo(Usuario, { foreignKey: "id_usuario_creador", as: "creador"})
Notificacion.belongsTo(Usuario, { foreignKey: "id_usuario_destinatario", as: "destinatario"});

Imagen.hasMany(Notificacion, { foreignKey: "id_img_evento", targetKey: "id_img", as: "imagen" })
Notificacion.belongsTo(Imagen, { foreignKey: "id_img_evento", sourceKey: "id_img", as: "notificaciones" })

Comentario.hasMany(Notificacion, { foreignKey: "id_comentario_notificacion", targetKey: "id_comentario", as: "comentario" })
Notificacion.belongsTo(Comentario, { foreignKey: "id_comentario_notificacion", sourceKey: "id_comentario", as: "comentario_notificacion" })

Valorizacion.hasMany(Notificacion, { foreignKey: "id_valorizacion_notificacion", targetKey: "id", as: "valorizacion" })
Notificacion.belongsTo(Valorizacion, { foreignKey: "id_valorizacion_notificacion", sourceKey: "id", as: "valorizacion_notificacion" })

Chat.hasMany(Mensaje, { foreignKey: "id_chat" });
Mensaje.belongsTo(Chat, { foreignKey: "id_chat" });

Usuario.hasMany(Mensaje, { foreignKey: "id_emisor" });
Mensaje.belongsTo(Usuario, { foreignKey: "id_emisor", as: "emisor" });

//================================================================================
Publicacion.hasMany(DenunciaPublicacion, { foreignKey: "id_post", as: "DenunciaPublicación"})
DenunciaPublicacion.belongsTo(Publicacion, { foreignKey: "id_post", as: "Publicación"})

Usuario.hasMany(DenunciaPublicacion, { foreignKey: "id_usuario"})
DenunciaPublicacion.belongsTo(Usuario, { foreignKey: "id_usuario"})

Motivo.hasMany(DenunciaPublicacion, { foreignKey: "id_motivo"})
DenunciaPublicacion.belongsTo(Motivo, { foreignKey: "id_motivo"})
//================================================================================

//================================================================================
Comentario.hasMany(DenunciaComentario, { foreignKey: "id_comentario"})
DenunciaComentario.belongsTo(Comentario, { foreignKey: "id_comentario"})

Usuario.hasMany(DenunciaComentario, { foreignKey: "id_usuario"})
DenunciaComentario.belongsTo(Usuario, { foreignKey: "id_usuario"})

Motivo.hasMany(DenunciaComentario, { foreignKey: "id_motivo"})
DenunciaComentario.belongsTo(Motivo, { foreignKey: "id_motivo"})

Motivo.hasMany(DenunciaComentario, { foreignKey: "id_motivo"})
DenunciaComentario.belongsTo(Motivo, { foreignKey: "id_motivo"})
//================================================================================

//⁡⁢⁣⁣𝗥𝗲𝗹𝗮𝗰𝗶𝗼𝗻𝗲𝘀 𝗡 𝗮 𝗡⁡

Publicacion.belongsToMany(Etiqueta, { through: Publicacion_Etiqueta, foreignKey: "id_post", otherKey: "id_etiqueta" })

Publicacion.belongsToMany(Etiqueta, { through: Publicacion_Etiqueta, foreignKey: "id_post", otherKey: "id_etiqueta", as: "Tags" })

Etiqueta.belongsToMany(Publicacion, { through: Publicacion_Etiqueta, foreignKey: 'id_etiqueta', otherKey: 'id_post'})

Publicacion.hasMany(Publicacion_Etiqueta, { foreignKey: "id_post"})
Publicacion_Etiqueta.belongsTo(Publicacion, { foreignKey: "id_post"})

Etiqueta.hasMany(Publicacion_Etiqueta, { foreignKey: "id_etiqueta"})
Publicacion_Etiqueta.belongsTo(Etiqueta, { foreignKey: "id_etiqueta"})

Imagen.belongsToMany(Etiqueta, { through: Imagen_Etiqueta, foreignKey: "id_img", otherKey: "id_etiqueta" })
Imagen.belongsToMany(Etiqueta, { through: Imagen_Etiqueta, foreignKey: "id_img", otherKey: "id_etiqueta", as: "imgTags" })

Etiqueta.belongsToMany(Imagen, { through: Imagen_Etiqueta, foreignKey: "id_etiqueta", otherKey: "id_img" })

Imagen.hasMany(Imagen_Etiqueta, { foreignKey: "id_img"})
Imagen_Etiqueta.belongsTo(Imagen, { foreignKey: "id_img"})

Etiqueta.hasMany(Imagen_Etiqueta, { foreignKey: "id_etiqueta"})
Imagen_Etiqueta.belongsTo(Etiqueta, { foreignKey: "id_etiqueta"})

Seguidores.belongsTo(Usuario, { foreignKey: "id_seguidor", as: "seguidor" })
Seguidores.belongsTo(Usuario, { foreignKey: "id_seguido", as: "seguido" })

Publicacion.belongsToMany(Favoritos, { through: Publicacion_Favoritos, foreignKey: "id_post", otherKey: "id_favoritos" })
Favoritos.belongsToMany(Publicacion, { through: Publicacion_Favoritos, foreignKey: "id_favoritos", otherKey: "id_post" })

Publicacion.hasMany(Publicacion_Favoritos, { foreignKey: "id_post"})
Publicacion_Favoritos.belongsTo(Publicacion, { foreignKey: "id_post"})

Favoritos.hasMany(Publicacion_Favoritos, { foreignKey: "id_favoritos"})
Publicacion_Favoritos.belongsTo(Favoritos, { foreignKey: "id_favoritos"})

Publicacion.belongsToMany(Colección, { through: Publicacion_Colecciones, foreignKey: "id_post", otherKey: "id_colección"})
Colección.belongsToMany(Publicacion, { through: Publicacion_Colecciones, foreignKey: "id_colección", otherKey: "id_post" })
/*
Publicacion.hasMany(Publicacion_Colecciones, { foreignKey: "id_post"})
Publicacion_Colecciones.belongsTo(Publicacion, { foreignKey: "id_post"})

Colección.hasMany(Publicacion_Colecciones, { foreignKey: "id_colección", onDelete: 'CASCADE'})
Publicacion_Colecciones.belongsTo(Colección, { foreignKey: "id_colección", onDelete: 'CASCADE'})
*/
//-------------------------------------------------------------------------------------


export async function db_conexion() {
    try {
        await sequelize.authenticate()
        console.log("Se conectó a la bd")

        await sequelize.sync({ alter: true })
        console.log("Sincronizacion de los modelos...")
    } catch (error) {
        console.error("Error en la conexion a la base de datos", error)
        throw error
    }
}