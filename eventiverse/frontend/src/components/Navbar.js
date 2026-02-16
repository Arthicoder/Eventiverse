import React from "react";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { FiMenu } from "react-icons/fi";
import { motion } from "framer-motion";
import { NotificationCenter } from "./NotificationCenter";

export const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(AuthContext);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg p-4 flex justify-between items-center"
    >
      <div className="flex items-center gap-3">
        <button onClick={toggleSidebar} className="md:hidden text-2xl">
          <FiMenu />
        </button>
        <Link to="/" className="text-2xl font-bold">
          Eventiverse
        </Link>
      </div>

      <div className="flex items-center gap-6">
        <NotificationCenter />
        <span className="hidden md:inline text-sm">Welcome, {user?.name}</span>
      </div>
    </motion.nav>
  );
};
