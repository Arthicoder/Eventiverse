const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportType: {
      type: String,
      enum: ["auto", "manual"],
      required: true,
    },
    totalRegistrations: Number,
    attendanceCount: Number,
    averageFeeding: Number,
    summary: String,
    outcome: String,
    learnings: String,
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    pdfUrl: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Report", ReportSchema);
