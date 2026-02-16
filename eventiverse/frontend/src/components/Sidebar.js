import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiHome,
  FiCalendar,
  FiUsers,
  FiBarChart2,
  FiSettings,
} from "react-icons/fi";
import { motion } from "framer-motion";

export const Sidebar = ({ role, isOpen, toggleSidebar }) => {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const handleChange = () => setIsDesktop(media.matches);
    handleChange();
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);
  const menuItems = {
    student: [
      { label: "Dashboard", icon: FiHome, path: "/dashboard" },
      { label: "Create Event", icon: FiCalendar, path: "/create-event" },
      { label: "Browse Events", icon: FiUsers, path: "/events" },
      { label: "My Events", icon: FiCalendar, path: "/my-events" },
      { label: "My Created", icon: FiCalendar, path: "/my-created" },
    ],
    admin: [
      { label: "Dashboard", icon: FiHome, path: "/dashboard" },
      { label: "Events", icon: FiCalendar, path: "/admin-events" },
      { label: "Users", icon: FiUsers, path: "/users" },
      { label: "Settings", icon: FiSettings, path: "/settings" },
    ],
  };

  const items = menuItems[role] || [];

  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: isDesktop ? 0 : isOpen ? 0 : -300 }}
      className="fixed md:relative md:translate-x-0 left-0 top-0 w-64 h-screen bg-gray-900 text-white p-4 z-40 md:z-0 overflow-y-auto"
    >
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Menu</h2>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={toggleSidebar}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-600 transition"
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </motion.div>
  );
};
