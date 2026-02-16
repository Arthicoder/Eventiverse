import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(email, password);
      toast.success("Login successful!");
      navigate(`/dashboard`);
    } catch (error) {
      toast.error(error.message || "Login failed");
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
        <span className="auth-particle" style={{ top: "10%", left: "12%" }} />
        <span
          className="auth-particle small"
          style={{ top: "20%", left: "80%" }}
        />
        <span className="auth-particle" style={{ top: "35%", left: "30%" }} />
        <span
          className="auth-particle large"
          style={{ top: "50%", left: "70%" }}
        />
        <span
          className="auth-particle small"
          style={{ top: "65%", left: "15%" }}
        />
        <span className="auth-particle" style={{ top: "75%", left: "55%" }} />
        <span
          className="auth-particle small"
          style={{ top: "85%", left: "85%" }}
        />
      </div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="auth-card rounded-2xl shadow-2xl p-8 w-full max-w-md"
      >
        <h1 className="auth-title text-3xl font-bold text-center mb-2">
          Eventiverse
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Sign in to manage and track campus events
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-blue-500 hover:underline font-semibold"
          >
            Sign up
          </Link>
        </p>
      </motion.div>
    </motion.div>
  );
};
