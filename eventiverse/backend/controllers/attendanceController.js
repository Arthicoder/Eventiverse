const Attendance = require("../models/Attendance");
const Event = require("../models/Event");

// @desc    Add attendance via QR code
// @route   POST /api/attendance
exports.addAttendance = async (req, res) => {
  try {
    const { eventId, studentId, QRCodeData } = req.body;

    // Check if already marked attendance
    let attendance = await Attendance.findOne({
      event: eventId,
      student: studentId,
    });
    if (attendance) {
      return res
        .status(400)
        .json({ success: false, message: "Attendance already marked" });
    }

    attendance = await Attendance.create({
      event: eventId,
      student: studentId,
      QRCodeData,
    });

    // Update event attendance count
    await Event.findByIdAndUpdate(eventId, { $inc: { attendanceCount: 1 } });

    res
      .status(201)
      .json({ success: true, message: "Attendance marked", attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance records for an event
// @route   GET /api/attendance/:eventId
exports.getAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({ event: req.params.eventId })
      .populate("student", "name email")
      .sort({ checkedInAt: -1 });

    res
      .status(200)
      .json({ success: true, count: attendance.length, attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
