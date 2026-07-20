const MedicalRecordService = require('../services/medicalRecordService');

exports.createRecord = async (req, res) => {
    try {
        const { patientId, appointmentId, diagnosis, notes } = req.body;
        const record = await MedicalRecordService.createRecord(patientId, appointmentId, diagnosis, notes);
        res.status(201).json({ success: true, data: record });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.addPrescription = async (req, res) => {
    try {
        const { recordId } = req.params;
        const { medicineName, dosage, instructions } = req.body;
        const prescription = await MedicalRecordService.addPrescription(recordId, medicineName, dosage, instructions);
        res.status(201).json({ success: true, data: prescription });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.addAttachment = async (req, res) => {
    try {
        const { recordId } = req.params;
        if (!req.file) throw new Error('No file uploaded');
        const attachment = await MedicalRecordService.addAttachment(recordId, req.file.filename, req.file.mimetype);
        res.status(201).json({ success: true, data: attachment });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.getPatientHistory = async (req, res) => {
    try {
        const { patientId } = req.params;
        const history = await MedicalRecordService.getPatientHistory(patientId);
        res.status(200).json({ success: true, data: history });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
