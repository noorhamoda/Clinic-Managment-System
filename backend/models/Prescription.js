const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const MedicalRecord = require('./MedicalRecord');

const Prescription = sequelize.define('Prescription', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  record_id: {
    type: DataTypes.INTEGER,
    references: {
      model: MedicalRecord,
      key: 'id'
    }
  },
  medicine_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dosage: {
    type: DataTypes.STRING,
    allowNull: false
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  tableName: 'Prescriptions'
});

Prescription.belongsTo(MedicalRecord, { foreignKey: 'record_id' });
MedicalRecord.hasMany(Prescription, { foreignKey: 'record_id', as: 'prescriptions' });

module.exports = Prescription;
