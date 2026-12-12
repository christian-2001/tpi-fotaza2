import { Model, DataTypes } from "sequelize"
import sequelize from "../db/config.js";
import { Persona } from "./Persona.js";
import bcrypt from "bcrypt"

export class Usuario extends Model {
    validarContraseña(contrasenia) {
        return bcrypt.compare(contrasenia, this.contrasenia)
    }
}

Usuario.init(
    {

        id_usuario: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            unique: "UsuarioUnico"
        },

        nombre_usuario: {
            type: DataTypes.STRING(50),
            unique: "UsuarioUnico",
        },

        nombre: {
            type: DataTypes.STRING(20),
        },

        apellido: {
            type: DataTypes.STRING(20),
        },

        fecha_nacimiento: {
            type: DataTypes.DATEONLY,
        },

        genero: {
            type: DataTypes.STRING(20),
        },

        mail: {
            type: DataTypes.STRING(),
            unique: true,
            allowNull: false
        },

        contrasenia: {
            type: DataTypes.STRING,
        },

        rol: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'usuario'
        },

        cant_publicaciones: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },

        cant_seguidores: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },

        cant_seguidos: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },

        estado: {
            type: DataTypes.STRING,
            defaultValue: "activa"
        },
    },

    {
        sequelize,
        modelName: "Usuario",
        tableName: "usuario",
        createdAt: true,
        deletedAt: true,
        hooks: {
            beforeSave: async (usuario) => {
                const salt = await bcrypt.genSalt(10)
                const hashedPassword = await bcrypt.hash(usuario.contrasenia, salt)
                usuario.contrasenia = hashedPassword
            }
        }
    }
)