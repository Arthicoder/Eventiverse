import React, { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import {
  FiCheckCircle,
  FiClock,
  FiUsers,
  FiCheck,
  FiX,
  FiMoon,
  FiSun,
  FiLogOut,
} from "react-icons/fi";
import { eventAPI, registrationAPI } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export const FacultyDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pendingApprovals: 0,
    events: 0,
    totalStudents: 0,
  });
  const [pendingEvents, setPendingEvents] = useState([]);
  const [approvedEvents, setApprovedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventRegistrations, setEventRegistrations] = useState({});
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true",
  );
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    fetchPendingEvents();
    fetchApprovedEvents();
  }, []);

  const fetchPendingEvents = async () => {
    try {
      setLoading(true);
      const response = await eventAPI.getFacultyPendingEvents();
      const events = response.data?.events || [];
      setPendingEvents(events);
      setStats({
        ...stats,
        pendingApprovals: events.length,
      });
    } catch (error) {
      console.error("Error fetching pending events:", error);
      toast.error("Failed to load pending events");
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedEvents = async () => {
    try {
      const response = await eventAPI.getFacultyApprovedEvents();
      const events = response.data?.events || [];
      setApprovedEvents(events);
      setStats((prev) => ({
        ...prev,
        events: events.length,
      }));
    } catch (error) {
      console.error("Error fetching approved events:", error);
    }
  };

  const fetchEventRegistrations = async (eventId) => {
    try {
      const response = await registrationAPI.getEventRegistrations(eventId);
      setEventRegistrations((prev) => ({
        ...prev,
        [eventId]: response.data?.registrations || [],
      }));
    } catch (error) {
      console.error(
        `Error fetching registrations for event ${eventId}:`,
        error,
      );
    }
  };

  useEffect(() => {
    approvedEvents.forEach((event) => {
      if (event._id && !eventRegistrations[event._id]) {
        fetchEventRegistrations(event._id);
      }
    });
  }, [approvedEvents, eventRegistrations]);

  const handleApproveEvent = async (eventId) => {
    try {
      await eventAPI.approveEvent(eventId, {
        status: "approved",
        approvalComments: "Approved by admin",
      });
      toast.success("Event approved!");
      fetchPendingEvents();
    } catch (error) {
      toast.error("Failed to approve event");
    }
  };

  const handleRejectEvent = async (eventId) => {
    try {
      await eventAPI.approveEvent(eventId, {
        status: "rejected",
        approvalComments: "Rejected by admin",
      });
      toast.success("Event rejected!");
      fetchPendingEvents();
    } catch (error) {
      toast.error("Failed to reject event");
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("darkMode", newMode.toString());
    document.documentElement.classList.toggle("dark", newMode);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <div
      className={`min-h-screen ${darkMode ? "dark bg-gray-900" : "bg-gray-100"} p-4 md:p-8`}
    >
      {/* Profile Section */}
      <div className="flex justify-end mb-4">
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className={`flex items-center gap-3 px-4 py-2 rounded-lg shadow-lg transition ${darkMode ? "bg-gray-800 text-white hover:bg-gray-700" : "bg-white text-gray-900 hover:bg-gray-50"}`}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="text-left hidden md:block">
              <p className="font-semibold">{user?.name}</p>
              <p
                className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"}`}
              >
                {user?.role}
              </p>
            </div>
          </button>

          {showProfileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`absolute right-0 mt-2 w-64 rounded-lg shadow-xl z-50 ${darkMode ? "bg-gray-800 text-white" : "bg-white"}`}
            >
              <div
                className={`p-4 border-b ${darkMode ? "border-gray-700" : "border-gray-200"}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{user?.name}</p>
                    <p
                      className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}
                    >
                      {user?.email}
                    </p>
                    <p
                      className={`text-xs ${darkMode ? "text-purple-400" : "text-purple-600"} font-semibold uppercase`}
                    >
                      {user?.role}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-2">
                <button
                  onClick={toggleDarkMode}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition ${darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}
                >
                  <span className="flex items-center gap-2">
                    {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
                    {darkMode ? "Light Mode" : "Dark Mode"}
                  </span>
                  <div
                    className={`w-12 h-6 rounded-full p-1 transition ${darkMode ? "bg-blue-600" : "bg-gray-300"}`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full transition transform ${darkMode ? "translate-x-6" : ""}`}
                    ></div>
                  </div>
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition mt-1"
                >
                  <FiLogOut size={18} />
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1
          className={`text-4xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Admin Dashboard 🛡️
        </h1>
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Review and manage all events
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-lg p-6 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Pending Approvals
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.pendingApprovals}
              </p>
            </div>
            <FiClock size={40} className="text-red-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className={`rounded-lg p-6 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Total Events
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.events}
              </p>
            </div>
            <FiCheckCircle size={40} className="text-blue-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className={`rounded-lg p-6 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Total Participants
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.totalStudents}
              </p>
            </div>
            <FiUsers size={40} className="text-green-500" />
          </div>
        </motion.div>
      </div>

      {/* Pending Events */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-lg shadow-lg p-6 ${darkMode ? "bg-gray-800" : "bg-white"}`}
      >
        <h2
          className={`text-2xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Events Pending Approval
        </h2>

        {loading ? (
          <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
            Loading...
          </p>
        ) : pendingEvents.length === 0 ? (
          <p
            className={`text-center py-8 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            No events pending approval
          </p>
        ) : (
          <div className="space-y-4">
            {pendingEvents.map((event) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`border rounded-lg p-4 hover:shadow-md transition ${darkMode ? "border-gray-700" : "border-gray-200"}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3
                      className={`text-xl font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {event.title}
                    </h3>
                    <p
                      className={`text-sm mt-1 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Created by: {event.creator.name} ({event.creator.email})
                    </p>
                  </div>
                  <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">
                    Pending
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p
                      className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Type
                    </p>
                    <p
                      className={`font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {event.eventType}
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Date
                    </p>
                    <p
                      className={`font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {new Date(event.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Time
                    </p>
                    <p
                      className={`font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {event.time}
                    </p>
                  </div>
                  <div>
                    <p
                      className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Venue
                    </p>
                    <p
                      className={`font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {event.venue}
                    </p>
                  </div>
                </div>

                <p
                  className={`text-sm mb-4 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                >
                  {event.description}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleApproveEvent(event._id)}
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition font-semibold"
                  >
                    <FiCheck /> Approve
                  </button>
                  <button
                    onClick={() => handleRejectEvent(event._id)}
                    className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition font-semibold"
                  >
                    <FiX /> Reject
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Approved Events */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-lg shadow-lg p-6 mt-8 ${darkMode ? "bg-gray-800" : "bg-white"}`}
      >
        <h2
          className={`text-2xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Approved Events
        </h2>

        {approvedEvents.length === 0 ? (
          <p
            className={`text-center py-8 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            No approved events yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className={`border-b ${darkMode ? "border-gray-700 bg-gray-700" : "border-gray-200 bg-gray-50"}`}
                >
                  <th
                    className={`text-left px-4 py-3 font-semibold ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                  >
                    Event Title
                  </th>
                  <th
                    className={`text-left px-4 py-3 font-semibold ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                  >
                    Creator
                  </th>
                  <th
                    className={`text-left px-4 py-3 font-semibold ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                  >
                    Date
                  </th>
                  <th
                    className={`text-left px-4 py-3 font-semibold ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                  >
                    Registrations
                  </th>
                  <th
                    className={`text-left px-4 py-3 font-semibold ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                  >
                    Content
                  </th>
                </tr>
              </thead>
              <tbody>
                {approvedEvents.map((event) => (
                  <tr
                    key={event._id}
                    className={`border-b ${darkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-200 hover:bg-gray-50"}`}
                  >
                    <td
                      className={`text-left px-4 py-3 font-medium ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {event.title}
                    </td>
                    <td
                      className={`text-left px-4 py-3 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      {event.creator?.name}
                    </td>
                    <td
                      className={`text-left px-4 py-3 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      {new Date(event.date).toLocaleDateString()}
                    </td>
                    <td
                      className={`text-left px-4 py-3 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${eventRegistrations[event._id]?.length > 0 ? "bg-blue-100 text-blue-800" : "bg-gray-200 text-gray-700"}`}
                      >
                        {eventRegistrations[event._id]?.length || 0} students
                      </span>
                    </td>
                    <td
                      className={`text-left px-4 py-3 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${event.contentReady ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                      >
                        {event.contentReady ? "Published" : "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};
