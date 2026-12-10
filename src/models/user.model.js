
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    matricNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    level: {
      type: DataTypes.ENUM('100L', '200L', '300L', '400L', '500L'),
      allowNull: false,
    },

    role: {
      type: DataTypes.ENUM('student', 'executive'),
      defaultValue: 'student',
      allowNull: false,
    },
  },
  {
    tableName: 'users',
    timestamps: true,
  }
);

export default User;
