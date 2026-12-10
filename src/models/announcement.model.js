
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Announcement = sequelize.define(
  'Announcement',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    targetLevel: {
      type: DataTypes.ENUM(
        'ALL',
        '100L',
        '200L',
        '300L',
        '400L',
        '500L'
      ),
      defaultValue: 'ALL',
      allowNull: false,
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'announcements',
    timestamps: true,
  }
);

export default Announcement;
