const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EatlaaAssistMessage = sequelize.define(
  'EatlaaAssistMessage',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    sender: {
      type: DataTypes.ENUM('user', 'assistant'),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    quickActions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'eatlaa_assist_messages',
    timestamps: true,
  }
);

module.exports = EatlaaAssistMessage;
