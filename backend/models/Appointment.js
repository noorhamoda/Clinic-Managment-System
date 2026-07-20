const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  patient_id: {
    type: DataTypes.INTEGER,
    references: {
      model: User,
      key: 'id'
    }
  },
  appointment_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Scheduled', 'In_Progress', 'Completed', 'Cancelled'),
    allowNull: false,
    defaultValue: 'Scheduled'
  },
  queue_number: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

Appointment.belongsTo(User, { foreignKey: 'patient_id', as: 'patient' });
User.hasMany(Appointment, { foreignKey: 'patient_id' });

module.exports = Appointment;
