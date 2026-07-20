const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const MedicalRecord = require('./MedicalRecord');

const Attachment = sequelize.define('Attachment', {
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
  file_path: {
    type: DataTypes.STRING,
    allowNull: false
  },
  file_type: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  tableName: 'Attachments'
});

Attachment.belongsTo(MedicalRecord, { foreignKey: 'record_id' });
MedicalRecord.hasMany(Attachment, { foreignKey: 'record_id', as: 'attachments' });

module.exports = Attachment;
