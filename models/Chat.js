import { Model, DataTypes } from "sequelize";
import sequelize from "../db/config.js";
import { Interes } from "./Interes.js";
import { Usuario } from "./Usuario.js";

export class Chat extends Model { }

Chat.init(
    {
        id_chat: { 
            type: DataTypes.INTEGER, 
            autoIncrement: true, 
            primaryKey: true 
        },

        id_interes: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: { 
                model: Interes, 
                key: "id_interes" 
            }
        }
    },

    { 
        sequelize, 
        modelName: "Chat", 
        tableName: "chat", 
        timestamps: true, 
        updatedAt: false 
    }
)