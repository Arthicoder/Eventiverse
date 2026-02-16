import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import { eventAPI, reportAPI } from "../api/axiosConfig";
import toast from "react-hot-toast";
import QRCode from "qrcode.react";

export const MyCreatedEvents = () => {
  const darkMode = localStorage.getItem("darkMode") === "true";
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [registrationsByEvent, setRegistrationsByEvent] = useState({});
  const [loadingRegistrations, setLoadingRegistrations] = useState({});

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventAPI.getMyCreatedEvents();
      console.log("API Response:", response);
      console.log("Events:", response.data?.events);
      const eventsList = response.data?.events || [];
      console.log("Events List:", eventsList);
      setEvents(eventsList);
      if (eventsList.length === 0) {
        console.log(
          "No events found - this might be correct if user hasn't created any",
        );
      }
    } catch (error) {
      console.error("Full error object:", error);
      console.error("Error response:", error.response);
      toast.error(
        error.response?.data?.message || "Failed to load created events",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const isEventEnded = (event) => {
    const eventDate = new Date(event.date);
    if (event.time) {
      const [hours, minutes] = event.time.split(":").map(Number);
      eventDate.setHours(hours || 0, minutes || 0, 0, 0);
    } else {
      eventDate.setHours(23, 59, 59, 999);
    }
    return Date.now() > eventDate.getTime();
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await eventAPI.deleteEvent(eventId);
      toast.success("Event deleted");
      fetchEvents();
    } catch (error) {
      toast.error("Failed to delete event");
    }
  };

  const handleGenerateReport = async (eventId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5001/api/reports/auto`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to generate report");
      }

      // Get the PDF blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Event_Report_${eventId}_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Report downloaded!");
    } catch (error) {
      toast.error(error.message || "Failed to generate report");
    }
  };

  const handleFeedbackToggle = async (eventId, nextState) => {
    try {
      await eventAPI.updateFeedbackOpen(eventId, { feedbackOpen: nextState });
      toast.success(nextState ? "Feedback opened" : "Feedback closed");
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update feedback");
    }
  };

  const fetchRegistrations = async (eventId) => {
    try {
      setLoadingRegistrations((prev) => ({ ...prev, [eventId]: true }));
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5001/api/registrations/event/${eventId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch registrations");
      }

      const data = await response.json();
      setRegistrationsByEvent((prev) => ({
        ...prev,
        [eventId]: data.registrations || [],
      }));
    } catch (error) {
      console.error("Error fetching registrations:", error);
      setRegistrationsByEvent((prev) => ({
        ...prev,
        [eventId]: [],
      }));
    } finally {
      setLoadingRegistrations((prev) => ({ ...prev, [eventId]: false }));
    }
  };

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"} p-4 md:p-8`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        <h1
          className={`text-3xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          My Created Events
        </h1>

        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`rounded-lg p-12 text-center ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div className="inline-block text-3xl mb-4">⏳</div>
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              Loading your created events...
            </p>
          </motion.div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-lg p-12 text-center ${darkMode ? "bg-gray-800" : "bg-white"} shadow-md`}
          >
            <div className="mb-6">
              <div className="text-6xl mb-4">📭</div>
              <p
                className={`text-lg font-semibold mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
              >
                No events created yet
              </p>
              <p
                className={`text-sm mb-6 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Get started by creating your first event
              </p>
              <button
                onClick={() => navigate("/create-event")}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition transform hover:scale-105"
              >
                <FiPlus size={20} />
                Create Your First Event
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-lg shadow-md overflow-hidden ${darkMode ? "bg-gray-800" : "bg-white"}`}
              >
                {/* Event Header */}
                <div className="p-6">
                  <h3
                    className={`text-2xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                  >
                    {event.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-6">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? "bg-blue-900 text-blue-200" : "bg-blue-100 text-blue-800"}`}
                    >
                      {event.eventType?.toUpperCase()}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        event.status === "approved"
                          ? darkMode
                            ? "bg-green-900 text-green-200"
                            : "bg-green-100 text-green-800"
                          : event.status === "pending"
                            ? darkMode
                              ? "bg-yellow-900 text-yellow-200"
                              : "bg-yellow-100 text-yellow-800"
                            : darkMode
                              ? "bg-red-900 text-red-200"
                              : "bg-red-100 text-red-800"
                      }`}
                    >
                      {event.status}
                    </span>
                    {event.contentReady && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? "bg-purple-900 text-purple-200" : "bg-purple-100 text-purple-800"}`}
                      >
                        Content Ready
                      </span>
                    )}
                  </div>

                  {/* Registered Students Section */}
                  <div
                    className={`mb-6 p-4 rounded-lg ${darkMode ? "bg-gray-900" : "bg-gray-50"} border ${darkMode ? "border-gray-700" : "border-gray-200"}`}
                  >
                    <button
                      onClick={() => {
                        if (!registrationsByEvent[event._id]) {
                          fetchRegistrations(event._id);
                        }
                      }}
                      className={`text-sm font-bold mb-3 cursor-pointer hover:opacity-80 transition ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                    >
                      👥 Registered Students ({event.registrationCount || 0})
                    </button>
                    {loadingRegistrations[event._id] ? (
                      <p
                        className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Loading registrations...
                      </p>
                    ) : !registrationsByEvent[event._id] ? (
                      <p
                        className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Click to view registered students
                      </p>
                    ) : (registrationsByEvent[event._id]?.length || 0) === 0 ? (
                      <p
                        className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        No registrations yet
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr
                              className={
                                darkMode ? "bg-gray-800" : "bg-gray-100"
                              }
                            >
                              <th
                                className={`px-3 py-2 text-left font-semibold ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                              >
                                Name
                              </th>
                              <th
                                className={`px-3 py-2 text-left font-semibold ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                              >
                                Email
                              </th>
                              <th
                                className={`px-3 py-2 text-left font-semibold ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                              >
                                Registered On
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {registrationsByEvent[event._id]?.map(
                              (reg, idx) => (
                                <tr
                                  key={idx}
                                  className={
                                    darkMode
                                      ? "border-b border-gray-700"
                                      : "border-b border-gray-200"
                                  }
                                >
                                  <td
                                    className={`px-3 py-2 ${darkMode ? "text-gray-300" : "text-gray-800"}`}
                                  >
                                    {reg.student?.name || "Unknown"}
                                  </td>
                                  <td
                                    className={`px-3 py-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                                  >
                                    {reg.student?.email || "-"}
                                  </td>
                                  <td
                                    className={`px-3 py-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                                  >
                                    {new Date(
                                      reg.registrationDate || reg.createdAt,
                                    ).toLocaleDateString()}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Event Details Grid - Aligned in 2x2 grid */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p
                        className={`text-xs font-semibold ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        DATE
                      </p>
                      <p
                        className={`text-sm mt-1 ${darkMode ? "text-gray-200" : "text-gray-800"}`}
                      >
                        {new Date(event.date).toLocaleDateString()}{" "}
                        {event.time ? `@ ${event.time}` : ""}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        VENUE
                      </p>
                      <p
                        className={`text-sm mt-1 ${darkMode ? "text-gray-200" : "text-gray-800"}`}
                      >
                        {event.venue || "TBA"}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        LOCATION
                      </p>
                      <p
                        className={`text-sm mt-1 ${darkMode ? "text-gray-200" : "text-gray-800"}`}
                      >
                        {event.location || "TBA"}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        DOMAIN
                      </p>
                      <p
                        className={`text-sm mt-1 ${darkMode ? "text-gray-200" : "text-gray-800"}`}
                      >
                        {event.domain?.toUpperCase() || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        REGISTRATIONS
                      </p>
                      <p
                        className={`text-sm mt-1 ${darkMode ? "text-gray-200" : "text-gray-800"}`}
                      >
                        {event.registrationCount || 0} registered
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {event.status === "pending" && (
                      <div
                        className={`px-4 py-2 rounded-lg text-sm font-semibold ${darkMode ? "bg-yellow-900 text-yellow-200" : "bg-yellow-100 text-yellow-800"}`}
                      >
                        ⏳ Awaiting Admin Approval
                      </div>
                    )}
                    {event.status === "approved" && !event.contentReady && (
                      <Link
                        to={`/create-event?eventId=${event._id}`}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                      >
                        + Add Content
                      </Link>
                    )}
                    {event.status === "approved" && event.contentReady && (
                      <>
                        <button
                          onClick={() =>
                            handleFeedbackToggle(event._id, !event.feedbackOpen)
                          }
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                            event.feedbackOpen
                              ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                              : "bg-purple-600 hover:bg-purple-700 text-white"
                          }`}
                          disabled={!isEventEnded(event)}
                          title={
                            !isEventEnded(event)
                              ? "Available after event ends"
                              : ""
                          }
                        >
                          {event.feedbackOpen
                            ? "Close Feedback"
                            : "Open Feedback"}
                        </button>
                        <button
                          onClick={() => handleGenerateReport(event._id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
                          disabled={!isEventEnded(event)}
                          title={
                            !isEventEnded(event)
                              ? "Available after event ends"
                              : "Download PDF Report"
                          }
                        >
                          📊 Generate Report
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>

                {/* QR Code Section for Approved Events */}
                {event.status === "approved" && (
                  <div
                    className={`border-t ${darkMode ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-gray-50"} p-6`}
                  >
                    <p
                      className={`text-sm font-semibold mb-4 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      Attendance QR Code
                    </p>
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-4 rounded-lg ${darkMode ? "bg-gray-800" : "bg-white"} border ${darkMode ? "border-gray-700" : "border-gray-200"}`}
                      >
                        <QRCode
                          value={JSON.stringify({ eventId: event._id })}
                          size={120}
                          bgColor={darkMode ? "#111827" : "#ffffff"}
                          fgColor={darkMode ? "#f3f4f6" : "#000000"}
                        />
                      </div>
                      <div
                        className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        <p>
                          Scan this code during the event to mark attendance.
                        </p>
                        <p className="mt-2">
                          {event.contentReady ? (
                            <span className="text-green-600 font-semibold">
                              ✓ Content published
                            </span>
                          ) : (
                            <span className="text-yellow-600 font-semibold">
                              ⚠ Content pending
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
