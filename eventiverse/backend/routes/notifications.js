const express = require("express");
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
} = require("../controllers/notificationController");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Get notifications
router.get("/", protect, getNotifications);

// Get unread count
router.get("/unread/count", protect, getUnreadCount);

// Mark notification as read
router.put("/:id/read", protect, markAsRead);

// Mark all as read
router.put("/mark/all/read", protect, markAllAsRead);

// Delete notification
router.delete("/:id", protect, deleteNotification);

module.exports = router;
