const express = require("express");
const {
  registerEvent,
  getMyEvents,
  cancelRegistration,
  getEventRegistrations,
} = require("../controllers/registrationController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, registerEvent);
router.get("/my-events", protect, getMyEvents);
router.delete("/:id", protect, cancelRegistration);
router.get("/event/:eventId", protect, getEventRegistrations);

module.exports = router;
