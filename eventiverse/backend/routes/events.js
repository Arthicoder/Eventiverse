const express = require("express");
const {
  createEvent,
  getEvents,
  getEvent,
  getEventFilters,
  getMyCreatedEvents,
  getFacultyPendingEvents,
  getFacultyApprovedEvents,
  approveEvent,
  updateEventContent,
  updateFeedbackOpen,
  deleteEvent,
} = require("../controllers/eventController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", getEvents);
router.get("/filters", getEventFilters);
router.get("/my-created", protect, getMyCreatedEvents);
router.get(
  "/faculty/pending",
  protect,
  authorize("admin"),
  getFacultyPendingEvents,
);
router.get(
  "/faculty/approved",
  protect,
  authorize("admin"),
  getFacultyApprovedEvents,
);
router.get("/:id", getEvent);
router.post("/", protect, createEvent);
router.put("/:id/approval", protect, authorize("admin"), approveEvent);
router.put("/:id/content", protect, updateEventContent);
router.put("/:id/feedback-open", protect, updateFeedbackOpen);
router.delete("/:id", protect, deleteEvent);

module.exports = router;
