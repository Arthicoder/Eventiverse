import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiBarChart2, FiCalendar, FiUsers, FiTrendingUp } from "react-icons/fi";
import { eventAPI, userAPI } from "../api/axiosConfig";

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalUsers: 0,
    activeEvents: 0,
    systemHealth: 98,
  });
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true",
  );

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const eventsResponse = await eventAPI.getEvents();
        const usersResponse = await userAPI.getAllUsers();

        setStats({
          totalEvents: eventsResponse.data.count,
          totalUsers: usersResponse.data.count,
          activeEvents: eventsResponse.data.events.filter(
            (e) => e.status === "approved",
          ).length,
          systemHealth: 98,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div
      className={`min-h-screen ${darkMode ? "dark bg-gray-900" : "bg-gray-100"} p-4 md:p-8`}
    >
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
          System overview and management
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
                Total Events
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.totalEvents}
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
                Total Users
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.totalUsers}
              </p>
            </div>
            <FiUsers size={40} className="text-green-500" />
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
                Active Events
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.activeEvents}
              </p>
            </div>
            <FiTrendingUp size={40} className="text-yellow-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className={`rounded-lg p-6 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                System Health
              </p>
              <p
                className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {stats.systemHealth}%
              </p>
            </div>
            <FiBarChart2 size={40} className="text-red-500" />
          </div>
        </motion.div>
      </div>

      {/* Admin Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`rounded-lg p-6 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
        >
          <h3
            className={`text-xl font-bold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}
          >
            Recent Events
          </h3>
          <div
            className={`space-y-2 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>Manage all events and their approvals</p>
            <button className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
              View Events
            </button>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`rounded-lg p-6 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
        >
          <h3
            className={`text-xl font-bold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}
          >
            User Management
          </h3>
          <div
            className={`space-y-2 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            <p>Manage user accounts</p>
            <button className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
              Manage Users
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
