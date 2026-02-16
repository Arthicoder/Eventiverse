const Event = require("../models/Event");
const Registration = require("../models/Registration");
const Attendance = require("../models/Attendance");
const Feedback = require("../models/Feedback");
const Report = require("../models/Report");
const {
  notifyEventApproved,
  notifyEventRejected,
  notifyNewRegistration,
  notifyFeedbackReceived,
} = require("../utils/notificationUtils");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

// @desc    Create event
// @route   POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      eventType,
      domain,
      district,
      date,
      time,
      venue,
      location,
      description,
      facultyMentor,
      coordinators,
      registrationFormLink,
    } = req.body;

    if (date) {
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const minDate = new Date(today);
      minDate.setDate(minDate.getDate() + 1);

      if (selectedDate < minDate) {
        return res.status(400).json({
          success: false,
          message: "Event date must be from tomorrow onward",
        });
      }
    }

    const event = await Event.create({
      title,
      eventType,
      domain,
      district,
      date,
      time,
      venue,
      location,
      description,
      creator: req.user.id,
      facultyMentor,
      coordinators,
      registrationFormLink,
    });

    res
      .status(201)
      .json({ success: true, message: "Event created successfully", event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all events
// @route   GET /api/events
exports.getEvents = async (req, res) => {
  try {
    const { status, eventType, sortBy, contentReady, domain, district } =
      req.query;
    let filter = {};

    if (status) filter.status = status;
    if (eventType) filter.eventType = eventType;
    if (domain) {
      const domainValues = Array.isArray(domain)
        ? domain
        : String(domain)
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean);
      if (domainValues.length > 1) {
        filter.domain = { $in: domainValues };
      } else if (domainValues.length === 1) {
        filter.domain = domainValues[0];
      }
    }
    if (district) filter.district = new RegExp(escapeRegex(district), "i");
    if (contentReady === "true") filter.contentReady = true;
    if (contentReady === "false") filter.contentReady = false;

    let query = Event.find(filter)
      .populate("creator", "name email")
      .populate("facultyMentor", "name email")
      .populate("coordinators", "name email");

    if (sortBy === "date") {
      query = query.sort({ date: 1 });
    }

    const events = await query;
    res.status(200).json({ success: true, count: events.length, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get filter counts for events
// @route   GET /api/events/filters
exports.getEventFilters = async (req, res) => {
  try {
    const { status, contentReady } = req.query;
    const match = {};

    if (status) match.status = status;
    if (contentReady === "true") match.contentReady = true;
    if (contentReady === "false") match.contentReady = false;

    const [domains, districts, eventTypes] = await Promise.all([
      Event.aggregate([
        { $match: match },
        { $group: { _id: "$domain", count: { $sum: 1 } } },
        { $match: { _id: { $nin: [null, ""] } } },
        { $sort: { _id: 1 } },
      ]),
      Event.aggregate([
        { $match: match },
        { $group: { _id: "$district", count: { $sum: 1 } } },
        { $match: { _id: { $nin: [null, ""] } } },
        { $sort: { _id: 1 } },
      ]),
      Event.aggregate([
        { $match: match },
        { $group: { _id: "$eventType", count: { $sum: 1 } } },
        { $match: { _id: { $nin: [null, ""] } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      domains: domains.map((item) => ({ value: item._id, count: item.count })),
      districts: districts.map((item) => ({
        value: item._id,
        count: item.count,
      })),
      eventTypes: eventTypes.map((item) => ({
        value: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get events created by logged-in user
// @route   GET /api/events/my-created
exports.getMyCreatedEvents = async (req, res) => {
  try {
    const events = await Event.find({ creator: req.user.id })
      .populate("creator", "name email")
      .populate("facultyMentor", "name email")
      .populate("coordinators", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: events.length, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("creator", "name email")
      .populate("facultyMentor", "name email")
      .populate("coordinators", "name email");

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    res.status(200).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get events pending approval (admin)
// @route   GET /api/events/faculty/pending
exports.getFacultyPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "pending" })
      .populate("creator", "name email")
      .populate("coordinators", "name email");

    res.status(200).json({ success: true, count: events.length, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get approved events (admin)
// @route   GET /api/events/faculty/approved
exports.getFacultyApprovedEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "approved" })
      .populate("creator", "name email")
      .populate("coordinators", "name email")
      .sort({ approvedAt: -1 });

    res.status(200).json({ success: true, count: events.length, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/Reject event
// @route   PUT /api/events/:id/approval
exports.approveEvent = async (req, res) => {
  try {
    const { status, approvalComments } = req.body;

    const event = await Event.findById(req.params.id).populate("creator");

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    event.status = status;
    event.approvalComments =
      approvalComments ||
      (status === "approved" ? "Approved by admin" : "Rejected by admin");
    if (status === "approved") {
      event.approvedAt = Date.now();
    }

    await event.save();

    // Send notification to event creator
    if (status === "approved") {
      await notifyEventApproved(event);
    } else if (status === "rejected") {
      await notifyEventRejected(event, approvalComments);
    }

    res
      .status(200)
      .json({ success: true, message: `Event ${status} successfully`, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update event content (poster, agenda, etc)
// @route   PUT /api/events/:id/content
exports.updateEventContent = async (req, res) => {
  try {
    const { posterImage, websiteContent, agenda, rules } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (event.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Event must be approved before adding content",
      });
    }

    event.posterImage = posterImage || event.posterImage;
    event.websiteContent = websiteContent || event.websiteContent;
    event.agenda = agenda || event.agenda;
    event.rules = rules || event.rules;
    event.contentReady = true;
    await event.save();

    res.status(200).json({
      success: true,
      message: "Event content updated",
      event,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Open/close feedback for event
// @route   PUT /api/events/:id/feedback-open
exports.updateFeedbackOpen = async (req, res) => {
  try {
    const { feedbackOpen } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    if (event.creator.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the event creator can update feedback access",
      });
    }

    const eventEnd = getEventEndDateTime(event);
    if (Date.now() < eventEnd.getTime()) {
      return res.status(400).json({
        success: false,
        message: "Feedback can only be opened after the event ends",
      });
    }

    event.feedbackOpen = Boolean(feedbackOpen);
    await event.save();

    res.status(200).json({
      success: true,
      message: "Feedback access updated",
      event,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
