import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiX, FiCheckCircle } from "react-icons/fi";
import { notificationAPI } from "../api/axiosConfig";
import toast from "react-hot-toast";

export const NotificationCenter = () => {
  const darkMode = localStorage.getItem("darkMode") === "true";
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUnreadCount();
    // Refresh every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationAPI.getUnreadCount();
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationAPI.getNotifications(false);
      setNotifications(response.data.notifications || []);
    } catch (error) {
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNotifications = () => {
    setIsOpen(true);
    fetchNotifications();
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );
      fetchUnreadCount();
    } catch (error) {
      toast.error("Failed to mark notification as read");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      toast.error("Failed to mark all as read");
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      fetchUnreadCount();
    } catch (error) {
      toast.error("Failed to delete notification");
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      event_approved: "✅",
      event_rejected: "❌",
      new_registration: "👤",
      feedback_received: "⭐",
      event_cancelled: "😔",
      event_reminder: "⏰",
    };
    return icons[type] || "📢";
  };

  const getNotificationColor = (type) => {
    const colors = {
      event_approved: "border-l-green-500",
      event_rejected: "border-l-red-500",
      new_registration: "border-l-blue-500",
      feedback_received: "border-l-yellow-500",
      event_cancelled: "border-l-red-500",
      event_reminder: "border-l-purple-500",
    };
    return colors[type] || "border-l-gray-500";
  };

  return (
    <>
      {/* Bell Icon Button */}
      <button
        onClick={handleOpenNotifications}
        className="relative p-2 rounded-lg transition"
        title="Notifications"
      >
        <FiBell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, x: 400 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 400 }}
              transition={{ type: "spring", damping: 25 }}
              className={`fixed right-0 top-0 h-screen w-96 ${
                darkMode ? "bg-gray-800" : "bg-white"
              } shadow-2xl z-50 flex flex-col overflow-hidden`}
            >
              {/* Header */}
              <div
                className={`p-4 border-b ${
                  darkMode ? "border-gray-700" : "border-gray-200"
                } flex justify-between items-center`}
              >
                <h2
                  className={`text-lg font-bold ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  Notifications
                </h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-300 dark:hover:bg-gray-700 rounded"
                >
                  <FiX size={20} />
                </button>
              </div>

              {/* Mark All as Read */}
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 border-b dark:border-gray-700"
                >
                  Mark all as read
                </button>
              )}

              {/* Notifications List */}
              <div
                className={`flex-1 overflow-y-auto ${
                  darkMode ? "bg-gray-900" : "bg-gray-50"
                }`}
              >
                {loading ? (
                  <div className="p-4 text-center">
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                      Loading notifications...
                    </p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                      No notifications yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 p-2">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification._id}
                        layout
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-3 rounded-lg border-l-4 cursor-pointer transition ${
                          notification.read
                            ? darkMode
                              ? "bg-gray-800"
                              : "bg-white"
                            : darkMode
                              ? "bg-gray-800 border-opacity-80"
                              : "bg-blue-50 border-opacity-80"
                        } ${getNotificationColor(notification.type)}`}
                        onClick={() => {
                          if (!notification.read) {
                            handleMarkAsRead(notification._id);
                          }
                          if (notification.actionUrl) {
                            window.location.href = notification.actionUrl;
                          }
                        }}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">
                                {getNotificationIcon(notification.type)}
                              </span>
                              <h3
                                className={`font-semibold text-sm ${
                                  darkMode ? "text-white" : "text-gray-900"
                                }`}
                              >
                                {notification.title}
                              </h3>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                              )}
                            </div>
                            <p
                              className={`text-xs mt-1 ${
                                darkMode ? "text-gray-400" : "text-gray-600"
                              }`}
                            >
                              {notification.message}
                            </p>
                            <p
                              className={`text-xs mt-2 ${
                                darkMode ? "text-gray-500" : "text-gray-500"
                              }`}
                            >
                              {new Date(
                                notification.createdAt,
                              ).toLocaleDateString()}{" "}
                              {new Date(
                                notification.createdAt,
                              ).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(notification._id);
                            }}
                            className="p-1 hover:bg-gray-300 dark:hover:bg-gray-700 rounded"
                          >
                            <FiX size={16} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
