const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointmentController");

router.post("/", appointmentController.create);
router.put("/:id/status", appointmentController.updateStatus);
router.get("/queue", appointmentController.getQueue);
router.get("/active/:patientId", appointmentController.getActive);
router.get("/history/:patientId", appointmentController.getHistory);
router.put("/:id/cancel", appointmentController.cancel);

module.exports = router;
