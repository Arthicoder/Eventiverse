const Notification = require("../models/Notification");

// Send notification to user
const sendNotification = async (
  recipientId,
  type,
  title,
  message,
  relatedEvent = null,
  relatedUser = null,
  actionUrl = null,
) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      type,
      title,
      message,
      relatedEvent,
      relatedUser,
      actionUrl,
    });
    return notification;
  } catch (error) {
    console.error("Error sending notification:", error);
    return null;
  }
};

// Notify event creator when event is approved
const notifyEventApproved = async (event) => {
  return sendNotification(
    event.creator,
    "event_approved",
    "Event Approved ✅",
    `Your event "${event.title}" has been approved by the admin!`,
    event._id,
    null,
    `/events/${event._id}`,
  );
};

// Notify event creator when event is rejected
const notifyEventRejected = async (event, reason = "") => {
  const message = reason
    ? `Your event "${event.title}" was rejected. Reason: ${reason}`
    : `Your event "${event.title}" has been rejected.`;

  return sendNotification(
    event.creator,
    "event_rejected",
    "Event Rejected ❌",
    message,
    event._id,
    null,
    `/events/${event._id}`,
  );
};

// Notify event creator when someone registers
const notifyNewRegistration = async (event, student) => {
  return sendNotification(
    event.creator,
    "new_registration",
    "New Registration 👤",
    `${student.name} registered for your event "${event.title}"`,
    event._id,
    student._id,
    `/my-created`,
  );
};

// Notify all registered students when event is cancelled
const notifyEventCancelled = async (event, registeredStudents) => {
  const promises = registeredStudents.map((studentId) =>
    sendNotification(
      studentId,
      "event_cancelled",
      "Event Cancelled 😔",
      `Event "${event.title}" has been cancelled.`,
      event._id,
      null,
      `/events`,
    ),
  );
  return Promise.all(promises);
};

// Notify event creator when feedback is received
const notifyFeedbackReceived = async (event, student, rating) => {
  return sendNotification(
    event.creator,
    "feedback_received",
    "New Feedback ⭐",
    `${student.name} left a ${rating} star feedback for "${event.title}"`,
    event._id,
    student._id,
    `/my-created`,
  );
};

module.exports = {
  sendNotification,
  notifyEventApproved,
  notifyEventRejected,
  notifyNewRegistration,
  notifyEventCancelled,
  notifyFeedbackReceived,
};
