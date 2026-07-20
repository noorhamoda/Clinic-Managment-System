const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');
const Attachment = require('../models/Attachment');
const AuditService = require('./auditService');

class MedicalRecordService {
    static async createRecord(patientId, appointmentId, diagnosis, notes) {
        const record = await MedicalRecord.create({
            patient_id: patientId,
            appointment_id: appointmentId,
            diagnosis,
            notes
        });
        await AuditService.logAction(null, 'CREATE', 'Medical_Records', record.id, { patientId, appointmentId, diagnosis, notes });
        return record;
    }

    static async addPrescription(recordId, medicineName, dosage, instructions) {
        const prescription = await Prescription.create({
            record_id: recordId,
            medicine_name: medicineName,
            dosage,
            instructions
        });
        await AuditService.logAction(null, 'CREATE', 'Prescriptions', prescription.id, { recordId, medicineName, dosage, instructions });
        return prescription;
    }

    static async addAttachment(recordId, filePath, fileType) {
        const attachment = await Attachment.create({
            record_id: recordId,
            file_path: filePath,
            file_type: fileType
        });
        await AuditService.logAction(null, 'CREATE', 'Attachments', attachment.id, { recordId, filePath, fileType });
        return attachment;
    }

    static async getPatientHistory(patientId) {
        return await MedicalRecord.findAll({
            where: { patient_id: patientId },
            include: [
                { model: Prescription, as: 'prescriptions' },
                { model: Attachment, as: 'attachments' }
            ],
            order: [['created_at', 'DESC']]
        });
    }
}

module.exports = MedicalRecordService;
