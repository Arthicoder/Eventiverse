const express = require("express");
const {
  addAttendance,
  getAttendance,
} = require("../controllers/attendanceController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, addAttendance);
router.get("/:eventId", protect, getAttendance);

module.exports = router;
