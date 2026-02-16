import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiCalendar, FiMapPin, FiUsers } from "react-icons/fi";
import { registrationAPI, feedbackAPI } from "../api/axiosConfig";
import toast from "react-hot-toast";

export const MyEvents = () => {
  const darkMode = localStorage.getItem("darkMode") === "true";
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedbackEvent, setFeedbackEvent] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    rating: "5",
    comments: "",
    suggestions: "",
  });

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    setLoading(true);
    try {
      const response = await registrationAPI.getMyEvents();
      setRegistrations(response.data.registrations || []);
    } catch (error) {
      toast.error("Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  const openFeedbackForm = (event) => {
    setFeedbackEvent(event);
    setFeedbackForm({ rating: "5", comments: "", suggestions: "" });
  };

  const closeFeedbackForm = () => {
    setFeedbackEvent(null);
  };

  const handleFeedbackChange = (e) => {
    setFeedbackForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackEvent) return;

    try {
      await feedbackAPI.submitFeedback({
        eventId: feedbackEvent._id,
        rating: parseInt(feedbackForm.rating, 10),
        comments: feedbackForm.comments,
        suggestions: feedbackForm.suggestions,
      });
      toast.success("Feedback submitted!");
      closeFeedbackForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit feedback");
    }
  };

  const visibleRegistrations = registrations.filter((reg) => reg?.event);

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"} p-4 md:p-8`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <h1
          className={`text-4xl font-bold mb-8 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          My Events 📋
        </h1>

        {loading ? (
          <div className="text-center py-12">
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              Loading your events...
            </p>
          </div>
        ) : visibleRegistrations.length === 0 ? (
          <div
            className={`text-center py-12 rounded-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              No events available. Some events may have been removed.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleRegistrations.map((reg) => (
              <motion.div
                key={reg._id}
                whileHover={{ scale: 1.02 }}
                onClick={() => navigate(`/events/${reg.event._id}`)}
                className={`rounded-lg p-6 shadow-lg cursor-pointer transition ${darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:shadow-xl"}`}
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <h3
                      className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      {reg.event.title}
                    </h3>
                    <span className="inline-block text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded">
                      {reg.event.eventType}
                    </span>
                  </div>

                  <div
                    className={`space-y-2 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                  >
                    <div className="flex items-center gap-2">
                      <FiCalendar size={16} />
                      <span>
                        {new Date(reg.event.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiMapPin size={16} />
                      <span>{reg.event.venue}</span>
                    </div>
                  </div>

                  <div>
                    <p
                      className={`text-sm mb-1 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      Status
                    </p>
                    <span
                      className={`inline-block px-3 py-1 rounded text-xs font-semibold ${
                        reg.status === "attended"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {reg.status}
                    </span>
                  </div>

                  <div className="flex gap-2 justify-end">
                    {reg.event.feedbackOpen && (
                      <button
                        onClick={() => openFeedbackForm(reg.event)}
                        className="px-3 py-2 text-sm bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                      >
                        Feedback
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {feedbackEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div
            className={`w-full max-w-lg rounded-2xl p-6 shadow-xl ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`}
          >
            <div className="mb-4">
              <h2
                className={`text-xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                Feedback for {feedbackEvent.title}
              </h2>
              <p
                className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Share your experience to help improve future events.
              </p>
            </div>

            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div>
                <label
                  className={`block text-sm font-semibold mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                >
                  Rating (1-5)
                </label>
                <select
                  name="rating"
                  value={feedbackForm.rating}
                  onChange={handleFeedbackChange}
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? "bg-gray-900 text-gray-100 border-gray-700" : "bg-white text-gray-900 border-gray-200"}`}
                  required
                >
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Great</option>
                  <option value="3">3 - Good</option>
                  <option value="2">2 - Fair</option>
                  <option value="1">1 - Poor</option>
                </select>
              </div>

              <div>
                <label
                  className={`block text-sm font-semibold mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                >
                  Comments
                </label>
                <textarea
                  name="comments"
                  value={feedbackForm.comments}
                  onChange={handleFeedbackChange}
                  rows="3"
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? "bg-gray-900 text-gray-100 border-gray-700" : "bg-white text-gray-900 border-gray-200"}`}
                />
              </div>

              <div>
                <label
                  className={`block text-sm font-semibold mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                >
                  Suggestions
                </label>
                <textarea
                  name="suggestions"
                  value={feedbackForm.suggestions}
                  onChange={handleFeedbackChange}
                  rows="3"
                  className={`w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${darkMode ? "bg-gray-900 text-gray-100 border-gray-700" : "bg-white text-gray-900 border-gray-200"}`}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeFeedbackForm}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold ${darkMode ? "border-gray-700 text-gray-200 hover:bg-gray-700" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
                >
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
