const Feedback = require("../models/Feedback");
const Event = require("../models/Event");
const User = require("../models/User");
const { notifyFeedbackReceived } = require("../utils/notificationUtils");

// @desc    Submit feedback
// @route   POST /api/feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { eventId, rating, comments, suggestions } = req.body;

    const event = await Event.findById(eventId).populate("creator");
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (!event.feedbackOpen) {
      return res.status(400).json({
        success: false,
        message: "Feedback is not open for this event",
      });
    }

    // Check if already submitted feedback
    let feedback = await Feedback.findOne({
      event: eventId,
      student: req.user.id,
    });
    if (feedback) {
      return res
        .status(400)
        .json({ success: false, message: "Feedback already submitted" });
    }

    // Get student details
    const student = await User.findById(req.user.id);

    feedback = await Feedback.create({
      event: eventId,
      student: req.user.id,
      rating,
      comments,
      suggestions,
    });

    // Update event average rating
    const allFeedback = await Feedback.find({ event: eventId });
    const avgRating =
      allFeedback.reduce((acc, f) => acc + f.rating, 0) / allFeedback.length;
    await Event.findByIdAndUpdate(eventId, { averageRating: avgRating });

    // Send notification to event creator
    await notifyFeedbackReceived(event, student, rating);

    res
      .status(201)
      .json({ success: true, message: "Feedback submitted", feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get feedback for an event
// @route   GET /api/feedback/:eventId
exports.getEventFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ event: req.params.eventId })
      .populate("student", "name")
      .sort({ submittedAt: -1 });

    res.status(200).json({ success: true, count: feedback.length, feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
