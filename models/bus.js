'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Bus extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Bus.belongsTo(models.Driver, {
        foreignKey: 'driverId'
      })
      Bus.hasMany(models.Transtion, {
        foreignKey: 'busId'
      })
    }
  }
  Bus.init({
    avtonumber: DataTypes.STRING,
    ip: DataTypes.STRING,
    driverId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Bus',
  });
  return Bus;
};