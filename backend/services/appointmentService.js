const Appointment = require('../models/Appointment');
const User = require('../models/User');
const AuditService = require('./auditService');
const { Op } = require('sequelize');
const { sequelize } = require('../config/db');

class AppointmentService {
    static async createAppointment(patientId, appointmentDate, io, phone) {
        // Use current time if appointmentDate is missing
        const finalDate = appointmentDate || new Date().toISOString();

        // Check for existing incomplete appointments
        const existingAppt = await Appointment.findOne({
            where: {
                patient_id: patientId,
                status: { [Op.notIn]: ['Completed', 'Cancelled'] }
            }
        });
        
        if (existingAppt) {
            throw new Error('لا يمكنك حجز موعد جديد لأن لديك موعداً جارياً أو مسجلاً بالفعل. يجب إتمام الكشف الحالي أولاً.');
        }

        // Update phone if provided
        if (phone) {
            await User.update({ phone }, { where: { id: patientId } });
        }

        // Calculate queue number
        const todayStr = new Date(finalDate).toISOString().split('T')[0];
        const maxQueue = await Appointment.max('queue_number', {
            where: sequelize.where(sequelize.fn('date', sequelize.col('appointment_date')), todayStr)
        });
        const queueNumber = (maxQueue || 0) + 1;

        const appointment = await Appointment.create({
            patient_id: patientId,
            appointment_date: finalDate,
            status: 'Scheduled',
            queue_number: queueNumber
        });

        // Audit log
        await AuditService.logAction(null, 'CREATE', 'Appointments', appointment.id, appointment);

        // Global socket event
        if (io) {
            io.emit('New Appointment', appointment);
            io.emit('Queue Update', await this.getTodayQueue());
        }

        return appointment;
    }

    static async updateStatus(appointmentId, status, io) {
        await Appointment.update({ status }, { where: { id: appointmentId } });
        const appointment = await Appointment.findByPk(appointmentId);
        
        // Audit log
        await AuditService.logAction(null, 'UPDATE', 'Appointments', appointmentId, { status });

        // Global socket event
        if (io) {
            io.emit('Queue Update', await this.getTodayQueue());
        }

        return appointment;
    }

    static async getTodayQueue() {
        const todayStr = new Date().toISOString().split('T')[0];
        return await Appointment.findAll({
            where: {
                [Op.or]: [
                    sequelize.where(sequelize.fn('date', sequelize.col('Appointment.appointment_date')), todayStr),
                    sequelize.where(sequelize.fn('date', sequelize.col('Appointment.created_at')), todayStr)
                ]
            },
            include: [{ model: User, as: 'patient', attributes: ['name'] }],
            order: [['queue_number', 'ASC']]
        }).then(appts => appts.map(a => {
            const data = a.toJSON();
            data.patient_name = data.patient ? data.patient.name : 'Unknown';
            return data;
        }));
    }

    static async getActiveByPatient(patientId) {
        return await Appointment.findOne({
            where: {
                patient_id: patientId,
                status: { [Op.notIn]: ['Completed', 'Cancelled'] }
            },
            order: [['created_at', 'DESC']]
        });
    }

    static async getPatientAppointments(patientId) {
        return await Appointment.findAll({
            where: { patient_id: patientId },
            order: [['appointment_date', 'DESC']]
        });
    }
}

module.exports = AppointmentService;
