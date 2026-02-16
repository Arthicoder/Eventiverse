const Report = require("../models/Report");
const Event = require("../models/Event");
const Attendance = require("../models/Attendance");
const Feedback = require("../models/Feedback");
const Registration = require("../models/Registration");
const { generateEventReportPDF } = require("../utils/pdfGenerator");

const getEventEndDateTime = (event) => {
  const eventDate = new Date(event.date);
  if (event.time) {
    const [hours, minutes] = event.time.split(":").map(Number);
    eventDate.setHours(hours || 0, minutes || 0, 0, 0);
  } else {
    eventDate.setHours(23, 59, 59, 999);
  }
  return eventDate;
};

// @desc    Generate auto report
// @route   POST /api/reports/auto
exports.generateAutoReport = async (req, res) => {
  try {
    const { eventId } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (event.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator can generate reports",
      });
    }

    const eventEnd = getEventEndDateTime(event);
    if (Date.now() < eventEnd.getTime()) {
      return res.status(400).json({
        success: false,
        message: "Reports can only be generated after the event ends",
      });
    }

    const registrations = await Registration.countDocuments({ event: eventId });
    const attendance = await Attendance.countDocuments({ event: eventId });
    const feedbacks = await Feedback.find({ event: eventId });
    const avgRating =
      feedbacks.length > 0
        ? feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length
        : 0;

    const report = await Report.create({
      event: eventId,
      creator: req.user.id,
      reportType: "auto",
      totalRegistrations: registrations,
      attendanceCount: attendance,
      averageFeeding: avgRating,
    });

    // Generate PDF
    const populatedEvent = await Event.findById(eventId).populate(
      "creator",
      "name email",
    );
    const pdfBuffer = await generateEventReportPDF(
      report,
      populatedEvent,
      feedbacks,
    );

    // Set response headers for PDF download
    const filename = `Event_Report_${event.title.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate manual report
// @route   POST /api/reports/manual
exports.generateManualReport = async (req, res) => {
  try {
    const { eventId, summary, outcome, learnings } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (event.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator can generate reports",
      });
    }

    const eventEnd = getEventEndDateTime(event);
    if (Date.now() < eventEnd.getTime()) {
      return res.status(400).json({
        success: false,
        message: "Reports can only be generated after the event ends",
      });
    }

    const registrations = await Registration.countDocuments({ event: eventId });
    const attendance = await Attendance.countDocuments({ event: eventId });

    const feedbacks = await Feedback.find({ event: eventId });
    const avgRating =
      feedbacks.length > 0
        ? feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length
        : 0;

    const report = await Report.create({
      event: eventId,
      creator: req.user.id,
      reportType: "manual",
      totalRegistrations: registrations,
      attendanceCount: attendance,
      averageFeeding: avgRating,
      summary,
      outcome,
      learnings,
    });

    // Generate PDF
    const populatedEvent = await Event.findById(eventId).populate(
      "creator",
      "name email",
    );
    const pdfBuffer = await generateEventReportPDF(
      report,
      populatedEvent,
      feedbacks,
    );

    // Set response headers for PDF download
    const filename = `Event_Report_${event.title.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reports for an event
// @route   GET /api/reports/event/:eventId
exports.getEventReports = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (event.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator can view reports",
      });
    }

    const reports = await Report.find({ event: req.params.eventId })
      .populate("event", "title")
      .populate("creator", "name")
      .sort({ generatedAt: -1 });

    res.status(200).json({ success: true, count: reports.length, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download report as PDF
// @route   GET /api/reports/download/:reportId
exports.downloadReportPDF = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId).populate("event");

    if (!report) {
      return res
        .status(404)
        .json({ success: false, message: "Report not found" });
    }

    const event = await Event.findById(report.event._id).populate(
      "creator",
      "name email",
    );

    if (event.creator._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator can download reports",
      });
    }

    const feedbacks = await Feedback.find({ event: event._id });
    const pdfBuffer = await generateEventReportPDF(report, event, feedbacks);

    const filename = `Event_Report_${event.title.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
