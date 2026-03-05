'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Transtion extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Transtion.belongsTo(models.Bus, {
        foreignKey: 'busId'
      });
      Transtion.belongsTo(models.Driver, {
        foreignKey: 'driverId'
      });
    }
  }
  Transtion.init({
    busId: DataTypes.INTEGER,
    driverId: DataTypes.INTEGER,
    pasanger_count: DataTypes.INTEGER,
    datatime: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Transtion',
  });
  return Transtion;
};