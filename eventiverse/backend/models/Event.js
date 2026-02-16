const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide event title"],
    },
    description: String,
    eventType: {
      type: String,
      enum: ["workshop", "seminar", "fest", "hackathon", "conference", "other"],
      required: true,
    },
    domain: {
      type: String,
      required: [true, "Please provide event domain"],
    },
    district: {
      type: String,
      required: [true, "Please provide event district"],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    facultyMentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    coordinators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    date: {
      type: Date,
      required: [true, "Please provide event date"],
    },
    time: String,
    venue: String,
    location: String,
    posterImage: String,
    websiteContent: String,
    agenda: String,
    rules: String,
    registrationFormLink: String,
    contentReady: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "completed", "cancelled"],
      default: "pending",
    },
    approvalComments: String,
    registrationLimit: Number,
    registrationCount: {
      type: Number,
      default: 0,
    },
    attendanceCount: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    approvedAt: Date,
    completedAt: Date,
    feedbackOpen: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Event", EventSchema);
