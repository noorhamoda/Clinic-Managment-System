const AppointmentService = require("../services/appointmentService");

exports.create = async (req, res) => {
  try {
    const { patientId, appointmentDate, phone } = req.body;
    const io = req.app.get("io");
    const appointment = await AppointmentService.createAppointment(
      patientId,
      appointmentDate,
      io,
      phone,
    );
    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const io = req.app.get("io");
    const appointment = await AppointmentService.updateStatus(id, status, io);
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getQueue = async (req, res) => {
  try {
    const queue = await AppointmentService.getTodayQueue();
    res.status(200).json({ success: true, data: queue });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getActive = async (req, res) => {
  try {
    const { patientId } = req.params;
    const appointment = await AppointmentService.getActiveByPatient(patientId);
    console.log(appointment);

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { patientId } = req.params;
    const history = await AppointmentService.getPatientAppointments(patientId);
    res.status(200).json({ success: true, data: history });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.cancel = async (req, res) => {
  try {
    const { id } = req.params;
    const io = req.app.get("io");
    const appointment = await AppointmentService.updateStatus(
      id,
      "Cancelled",
      io,
    );

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
