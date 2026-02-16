const express = require("express");
const {
  generateAutoReport,
  generateManualReport,
  getEventReports,
  downloadReportPDF,
} = require("../controllers/reportController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/auto", protect, generateAutoReport);
router.post("/manual", protect, generateManualReport);
router.get("/event/:eventId", protect, getEventReports);
router.get("/download/:reportId", protect, downloadReportPDF);

module.exports = router;
