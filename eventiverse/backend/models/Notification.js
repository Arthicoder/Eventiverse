const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "event_approved",
        "event_rejected",
        "new_registration",
        "feedback_received",
        "event_cancelled",
        "event_reminder",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    relatedEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
    },
    relatedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    read: {
      type: Boolean,
      default: false,
    },
    actionUrl: String,
    createdAt: {
      type: Date,
      default: Date.now,
      expire: 2592000, // Auto-delete after 30 days
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notification", NotificationSchema);
