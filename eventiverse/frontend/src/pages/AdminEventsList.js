import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiCheckCircle,
  FiXCircle,
  FiTrash2,
  FiMessageSquare,
  FiAlertCircle,
} from "react-icons/fi";
import { eventAPI } from "../api/axiosConfig";
import toast from "react-hot-toast";

export const AdminEventsList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [messageText, setMessageText] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const darkMode = localStorage.getItem("darkMode") === "true";

  useEffect(() => {
    fetchEvents();
  }, [statusFilter]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {
        status: statusFilter || undefined,
      };
      const response = await eventAPI.getEvents(params);
      setEvents(response.data.events || []);
    } catch (error) {
      toast.error("Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEvent = async (eventId) => {
    try {
      await eventAPI.approveEvent(eventId);
      toast.success("Event approved successfully");
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve event");
    }
  };

  const handleRejectEvent = async (eventId) => {
    try {
      await eventAPI.approveEvent(eventId, { status: "rejected" });
      toast.success("Event rejected");
      fetchEvents();
    } catch (error) {
      toast.error("Failed to reject event");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this event? This action cannot be undone.",
      )
    ) {
      try {
        await eventAPI.deleteEvent(eventId);
        toast.success("Event deleted successfully");
        fetchEvents();
      } catch (error) {
        toast.error("Failed to delete event");
      }
    }
  };

  const handleBlockEvent = async (eventId) => {
    try {
      await eventAPI.approveEvent(eventId, { status: "blocked" });
      toast.success("Event blocked successfully");
      fetchEvents();
    } catch (error) {
      toast.error("Failed to block event");
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) {
      toast.error("Message cannot be empty");
      return;
    }

    try {
      // TODO: Implement message sending endpoint
      toast.success("Message sent to event creator");
      setMessageText("");
      setShowMessageModal(false);
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "approved":
        return darkMode
          ? "bg-green-900 text-green-200"
          : "bg-green-100 text-green-800";
      case "pending":
        return darkMode
          ? "bg-yellow-900 text-yellow-200"
          : "bg-yellow-100 text-yellow-800";
      case "rejected":
        return darkMode ? "bg-red-900 text-red-200" : "bg-red-100 text-red-800";
      case "blocked":
        return darkMode
          ? "bg-orange-900 text-orange-200"
          : "bg-orange-100 text-orange-800";
      default:
        return darkMode
          ? "bg-gray-700 text-gray-200"
          : "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"} p-4 md:p-8`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        <h1
          className={`text-4xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Manage Events 📋
        </h1>
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Approve, reject, block, or manage event submissions
        </p>

        {/* Filter */}
        <div className="mb-6 mt-6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-800 border-gray-600 text-gray-100" : "bg-white border-gray-300 text-gray-900"}`}
          >
            <option value="">All Status</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        {/* Events Table */}
        {loading ? (
          <div
            className={`text-center py-12 rounded-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              Loading events...
            </p>
          </div>
        ) : events.length === 0 ? (
          <div
            className={`text-center py-12 rounded-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              No events found
            </p>
          </div>
        ) : (
          <div
            className={`rounded-lg shadow-lg overflow-hidden ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={darkMode ? "bg-gray-700" : "bg-gray-200"}>
                  <tr>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Event Title
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Creator
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Date
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Type
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Domain
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Location
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Status
                    </th>
                    <th
                      className={`px-6 py-3 text-left text-sm font-semibold ${darkMode ? "text-gray-200" : "text-gray-900"}`}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr
                      key={event._id}
                      className={`border-b ${darkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-100 hover:bg-gray-50"}`}
                    >
                      <td
                        className={`px-6 py-3 text-sm font-semibold ${darkMode ? "text-gray-100" : "text-gray-900"}`}
                      >
                        <div className="max-w-xs truncate">{event.title}</div>
                      </td>
                      <td
                        className={`px-6 py-3 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {event.creator?.name || "Unknown"}
                      </td>
                      <td
                        className={`px-6 py-3 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {new Date(event.date).toLocaleDateString()}
                      </td>
                      <td
                        className={`px-6 py-3 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {event.eventType}
                      </td>
                      <td
                        className={`px-6 py-3 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {event.domain}
                      </td>
                      <td
                        className={`px-6 py-3 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        <div className="max-w-xs truncate">
                          {event.location || "-"}
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <span
                          className={`inline-block px-3 py-1 rounded text-xs font-semibold ${getStatusBadgeColor(event.status)}`}
                        >
                          {event.status}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2">
                          {event.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleApproveEvent(event._id)}
                                className="p-2 text-green-500 hover:bg-green-100 rounded transition"
                                title="Approve"
                              >
                                <FiCheckCircle />
                              </button>
                              <button
                                onClick={() => handleRejectEvent(event._id)}
                                className="p-2 text-red-500 hover:bg-red-100 rounded transition"
                                title="Reject"
                              >
                                <FiXCircle />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => {
                              setSelectedEventId(event._id);
                              setShowMessageModal(true);
                            }}
                            className="p-2 text-blue-500 hover:bg-blue-100 rounded transition"
                            title="Send Message"
                          >
                            <FiMessageSquare />
                          </button>
                          {event.status !== "blocked" && (
                            <button
                              onClick={() => handleBlockEvent(event._id)}
                              className="p-2 text-orange-500 hover:bg-orange-100 rounded transition"
                              title="Block Event"
                            >
                              <FiAlertCircle />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteEvent(event._id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded transition"
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>

      {/* Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-lg p-6 max-w-md w-full mx-4 ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <h2
              className={`text-xl font-bold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}
            >
              Send Message to Creator
            </h2>
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Enter your message..."
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4 ${darkMode ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400" : "bg-white border-gray-300 text-gray-900"}`}
              rows="4"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSendMessage}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                Send
              </button>
              <button
                onClick={() => {
                  setShowMessageModal(false);
                  setMessageText("");
                }}
                className={`flex-1 font-semibold py-2 px-4 rounded-lg transition ${darkMode ? "bg-gray-700 hover:bg-gray-600 text-gray-100" : "bg-gray-200 hover:bg-gray-300 text-gray-900"}`}
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
