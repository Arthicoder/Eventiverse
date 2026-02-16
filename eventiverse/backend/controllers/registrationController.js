const Registration = require("../models/Registration");
const Event = require("../models/Event");
const User = require("../models/User");
const { notifyNewRegistration } = require("../utils/notificationUtils");
const { sendRegistrationEmail } = require("../utils/emailService");

// @desc    Register for event
// @route   POST /api/registrations
exports.registerEvent = async (req, res) => {
  try {
    const { eventId } = req.body;
    const userId = req.user.id;

    // Get event details
    const event = await Event.findById(eventId).populate("creator");
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    // Check if user is the event creator
    if (event.creator._id.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot register for your own event",
      });
    }

    // Check if already registered
    let registration = await Registration.findOne({
      event: eventId,
      student: userId,
    });
    if (registration) {
      return res
        .status(400)
        .json({ success: false, message: "Already registered for this event" });
    }

    // Get student details for notification
    const student = await User.findById(userId);

    // Create registration
    registration = await Registration.create({
      event: eventId,
      student: userId,
    });

    // Update event registration count
    await Event.findByIdAndUpdate(eventId, { $inc: { registrationCount: 1 } });

    // Send notification to event creator
    await notifyNewRegistration(event, student);

    // Send registration email to student
    await sendRegistrationEmail({
      recipientEmail: student.email,
      recipientName: student.name,
      event,
    });

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      registration,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my events (registered events)
// @route   GET /api/registrations/my-events
exports.getMyEvents = async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user.id })
      .populate("event")
      .sort({ registrationDate: -1 });

    res
      .status(200)
      .json({ success: true, count: registrations.length, registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:id
exports.cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res
        .status(404)
        .json({ success: false, message: "Registration not found" });
    }

    // Update event registration count
    await Event.findByIdAndUpdate(registration.event, {
      $inc: { registrationCount: -1 },
    });

    await Registration.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Registration cancelled" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get event registrations
// @route   GET /api/registrations/event/:eventId
exports.getEventRegistrations = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).select("creator");

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (event.creator.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only the event creator can view registrations",
      });
    }

    const registrations = await Registration.find({ event: req.params.eventId })
      .populate("student", "name email")
      .sort({ registrationDate: -1 });

    res
      .status(200)
      .json({ success: true, count: registrations.length, registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
