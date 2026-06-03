const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const RestaurantGallery = sequelize.define(
  'RestaurantGallery',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    restaurantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    caption: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: 'restaurant_gallery',
    timestamps: true,
  }
);

module.exports = RestaurantGallery;
