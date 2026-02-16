import React, { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiCalendar,
  FiCheckCircle,
  FiUser,
  FiMoon,
  FiSun,
  FiLogOut,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { eventAPI } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";
import QRCode from "qrcode.react";

export const StudentDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    upcomingEvents: 0,
    registeredEvents: 0,
    attendedEvents: 0,
  });
  const [createdEvents, setCreatedEvents] = useState([]);
  const [loadingCreated, setLoadingCreated] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true",
  );
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await eventAPI.getEvents({ status: "approved" });
        setStats({
          ...stats,
          upcomingEvents: response.data.count,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    fetchCreatedEvents();
  }, []);

  const fetchCreatedEvents = async () => {
    try {
      setLoadingCreated(true);
      const response = await eventAPI.getMyCreatedEvents();
      setCreatedEvents(response.data?.events || []);
    } catch (error) {
      toast.error("Failed to load your created events");
    } finally {
      setLoadingCreated(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await eventAPI.deleteEvent(eventId);
      toast.success("Event deleted");
      fetchCreatedEvents();
    } catch (error) {
      toast.error("Failed to delete event");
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
          Welcome Student! 👋
        </h1>
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Discover and manage college events
        </p>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-8 shadow-lg cursor-pointer"
        >
          <Link
            to="/create-event"
            className="flex items-center justify-between"
          >
            <div>
              <h3 className="text-2xl font-bold">Create Event</h3>
              <p className="text-blue-100">Organize your own event</p>
            </div>
            <FiPlus size={40} />
          </Link>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-8 shadow-lg cursor-pointer"
        >
          <Link to="/events" className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">Browse Events</h3>
              <p className="text-purple-100">Register for exciting events</p>
            </div>
            <FiCalendar size={40} />
          </Link>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg p-8 shadow-lg cursor-pointer"
        >
          <Link to="/my-events" className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">My Events</h3>
              <p className="text-emerald-100">View your registrations</p>
            </div>
            <FiUser size={40} />
          </Link>
        </motion.div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                Upcoming Events
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.upcomingEvents}
              </p>
            </div>
            <FiCalendar size={40} className="text-blue-500" />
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
                Your Registrations
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.registeredEvents}
              </p>
            </div>
            <FiCheckCircle size={40} className="text-green-500" />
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
                Events Attended
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.attendedEvents}
              </p>
            </div>
            <FiCheckCircle size={40} className="text-yellow-500" />
          </div>
        </motion.div>
      </div>

      {/* Created Events */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mt-10 rounded-lg shadow-lg p-6 ${darkMode ? "bg-gray-800" : "bg-white"}`}
      >
        <h2
          className={`text-2xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Your Created Events
        </h2>

        {loadingCreated ? (
          <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
            Loading...
          </p>
        ) : createdEvents.length === 0 ? (
          <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
            No events created yet.
          </p>
        ) : (
          <div className="space-y-4">
            {createdEvents.map((event) => (
              <div
                key={event._id}
                className={`border rounded-lg p-4 ${darkMode ? "border-gray-700" : "border-gray-200"}`}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3
                      className={`text-lg font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {event.title}
                    </h3>
                    <p
                      className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Status:{" "}
                      <span className="font-semibold">{event.status}</span>
                      {event.contentReady
                        ? " • Content Ready"
                        : " • Content Pending"}
                    </p>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {event.status === "approved" && !event.contentReady && (
                      <Link
                        to={`/create-event?eventId=${event._id}`}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                      >
                        Add Content
                      </Link>
                    )}
                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {event.status === "approved" && (
                  <div className="mt-4 flex flex-col md:flex-row md:items-center gap-4">
                    <div>
                      <p
                        className={`text-sm mb-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Attendance QR
                      </p>
                      <QRCode
                        value={JSON.stringify({ eventId: event._id })}
                        size={120}
                      />
                    </div>
                    <p
                      className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Scan this QR during the event to mark attendance.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
