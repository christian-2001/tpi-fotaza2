import { Model, DataTypes } from "sequelize"
import sequelize from "../db/config.js";
import { Imagen } from "./Imagen.js";
import { Usuario } from "./Usuario.js";
import { Comentario } from "./Comentario.js";
import { Valorizacion } from "./Valorizacion.js";

export class Notificacion extends Model { }

Notificacion.init(
    {
        id_notificacion: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        tipo_evento: {
            type: DataTypes.STRING,
            allowNull: false
        },

        id_usuario_creador: {
            type: DataTypes.INTEGER,
            references: {
                model: Usuario,
                key: "id_usuario"
            },
            allowNull: false,
            onDelete: "CASCADE"
        },

        id_usuario_destinatario: {
            type: DataTypes.INTEGER,
            references: {
                model: Usuario,
                key: "id_usuario"
            },
            allowNull: false,
            onDelete: "CASCADE"
        },

        id_img_evento: {
            type: DataTypes.INTEGER,
            references: {
                model: Imagen,
                key: "id_img"
            },
            allowNull: true,
            onDelete: "CASCADE"
        },
    
        id_comentario_notificacion: {
            type: DataTypes.INTEGER,
            references: {
                model: Comentario,
                key: "id_comentario"
            },
            allowNull: true,
            onDelete: "CASCADE"
        },

        id_valorizacion_notificacion: {
            type: DataTypes.INTEGER,
            references: {
                model: Valorizacion,
                key: "id"
            },
            allowNull: true,
            onDelete: "CASCADE"
        },

        texto_notificacion: {
            type: DataTypes.STRING,
            allowNull: false
        },

        fecha_notificacion: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },

        notificacion_leida: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
    },

    {
        sequelize,
        modelName: "Notificacion",
        tableName: "notificacion",
    }
)