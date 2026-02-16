import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const { register, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(
        formData.name,
        formData.email,
        formData.password,
        "student",
      );
      toast.success("Registration successful! Please verify your email.");
      navigate("/verify-email");
    } catch (error) {
      toast.error(error.message || "Registration failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen auth-shell flex items-center justify-center p-4"
    >
      <div className="auth-overlay" />
      <div className="auth-particles">
        <span className="auth-particle" style={{ top: "12%", left: "18%" }} />
        <span
          className="auth-particle small"
          style={{ top: "22%", left: "78%" }}
        />
        <span className="auth-particle" style={{ top: "38%", left: "28%" }} />
        <span
          className="auth-particle large"
          style={{ top: "52%", left: "72%" }}
        />
        <span
          className="auth-particle small"
          style={{ top: "68%", left: "20%" }}
        />
        <span className="auth-particle" style={{ top: "80%", left: "58%" }} />
        <span
          className="auth-particle small"
          style={{ top: "86%", left: "86%" }}
        />
      </div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="auth-card rounded-2xl shadow-2xl p-8 w-full max-w-md"
      >
        <h1 className="auth-title text-3xl font-bold text-center mb-2">
          Join Eventiverse
        </h1>
        <p className="text-center text-gray-600 mb-8">Create your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              placeholder="Your Full Name"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              placeholder="you@example.com"
              required
            />
            <p className="text-gray-500 text-sm mt-1">
              Use a valid email address
            </p>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              placeholder="Create a strong password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-500 hover:underline font-semibold"
          >
            Login
          </Link>
        </p>
      </motion.div>
    </motion.div>
  );
};
