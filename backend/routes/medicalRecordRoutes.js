const express = require('express');
const router = express.Router();
const medicalRecordController = require('../controllers/medicalRecordController');
const upload = require('../config/multer');

router.post('/', medicalRecordController.createRecord);
router.post('/:recordId/prescriptions', medicalRecordController.addPrescription);
router.post('/:recordId/attachments', upload.single('file'), medicalRecordController.addAttachment);
router.get('/patient/:patientId', medicalRecordController.getPatientHistory);

module.exports = router;
