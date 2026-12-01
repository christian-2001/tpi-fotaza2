import { Model, DataTypes } from "sequelize";
import sequelize from "../db/config.js";
import { Chat } from "./Chat.js";
import { Usuario } from "./Usuario.js";

export class Mensaje extends Model { }

Mensaje.init(
    {
        id_mensaje: { 
            type: DataTypes.INTEGER, 
            autoIncrement: true, 
            primaryKey: true 
        },

        id_chat: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { 
                model: Chat, 
                key: "id_chat" 
            }
        },

        id_emisor: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { 
                model: Usuario, 
                key: "id_usuario" 
            }
        },

        contenido: { 
            type: DataTypes.TEXT, 
            allowNull: false, 
        }
    },

    {
        sequelize,
        modelName: "Mensaje",
        tableName: "mensaje",
        timestamps: true,
        updatedAt: false,
    }
);