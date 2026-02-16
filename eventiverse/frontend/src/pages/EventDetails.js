import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiCalendar, FiMapPin, FiUser } from "react-icons/fi";
import { eventAPI, registrationAPI, feedbackAPI } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";

export const EventDetails = () => {
  const { user } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const darkMode = localStorage.getItem("darkMode") === "true";
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    comments: "",
    suggestions: "",
  });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const response = await eventAPI.getEvent(id);
        setEvent(response.data?.event || null);
      } catch (error) {
        toast.error("Failed to load event details");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  useEffect(() => {
    const fetchRegistrations = async () => {
      if (!event || !user) return;
      if (event.creator?._id !== user.id) return;

      setLoadingRegistrations(true);
      try {
        const response = await registrationAPI.getEventRegistrations(event._id);
        setRegistrations(response.data?.registrations || []);
      } catch (error) {
        toast.error("Failed to load registrations");
      } finally {
        setLoadingRegistrations(false);
      }
    };

    fetchRegistrations();
  }, [event, user]);

  const handleRegister = async () => {
    if (!event) return;
    if (event.registrationFormLink) {
      window.open(event.registrationFormLink, "_blank", "noopener,noreferrer");
      return;
    }
    setRegistering(true);
    try {
      await registrationAPI.registerEvent({ eventId: event._id });
      toast.success("Registered successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  const isEventEnded = () => {
    if (!event) return false;
    const eventDate = new Date(event.date);
    if (event.time) {
      const [hours, minutes] = event.time.split(":").map(Number);
      eventDate.setHours(hours || 0, minutes || 0, 0, 0);
    } else {
      eventDate.setHours(23, 59, 59, 999);
    }
    return Date.now() > eventDate.getTime();
  };

  const isUserRegistered = () => {
    if (!user || !event) return false;
    return (
      event.registrationCount > 0 &&
      registrations.some((r) => r.student?._id === user.id)
    );
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!event || !feedbackForm.rating) {
      toast.error("Please provide a rating");
      return;
    }

    setSubmittingFeedback(true);
    try {
      await feedbackAPI.submitFeedback({
        eventId: event._id,
        rating: feedbackForm.rating,
        comments: feedbackForm.comments,
        suggestions: feedbackForm.suggestions,
      });
      toast.success("Thank you! Feedback submitted successfully");
      setFeedbackForm({ rating: 5, comments: "", suggestions: "" });
      setFeedbackSubmitted(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmittingFeedback(false);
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
        <button
          onClick={() => navigate(-1)}
          className={`flex items-center gap-2 text-sm font-semibold mb-6 ${darkMode ? "text-blue-300 hover:text-blue-200" : "text-blue-600 hover:text-blue-700"}`}
        >
          <FiArrowLeft /> Back
        </button>

        {loading ? (
          <div className="text-center py-12">
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              Loading event details...
            </p>
          </div>
        ) : !event ? (
          <div
            className={`text-center py-12 rounded-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              Event not found.
            </p>
          </div>
        ) : (
          <div
            className={`rounded-2xl shadow-lg overflow-hidden ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div className={darkMode ? "h-64 bg-gray-900" : "h-64 bg-gray-100"}>
              {event.posterImage ? (
                <img
                  src={event.posterImage}
                  alt={event.title}
                  className="w-full h-64 object-cover"
                />
              ) : (
                <div
                  className={
                    darkMode
                      ? "w-full h-64 flex items-center justify-center text-gray-500"
                      : "w-full h-64 flex items-center justify-center text-gray-400"
                  }
                >
                  No poster available
                </div>
              )}
            </div>

            <div className="p-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded-full uppercase">
                  {event.eventType}
                </span>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  {event.status}
                </span>
              </div>

              <h1
                className={`text-3xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
              >
                {event.title}
              </h1>

              <div
                className={`flex flex-wrap gap-2 text-xs mb-4 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                {event.domain && (
                  <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full uppercase">
                    {event.domain}
                  </span>
                )}
                {event.district && (
                  <span className="bg-amber-50 text-amber-700 px-2 py-1 rounded-full">
                    {event.district}
                  </span>
                )}
              </div>

              <div
                className={`flex flex-wrap gap-4 text-sm mb-6 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                <div className="flex items-center gap-2">
                  <FiMapPin className="text-red-500" />
                  <span>{event.venue || "TBA"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiCalendar className="text-green-600" />
                  <span>
                    {event.date
                      ? new Date(event.date).toLocaleDateString()
                      : "TBA"}
                    {event.time ? ` • ${event.time}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FiUser className="text-blue-600" />
                  <span>
                    {event.creator?.name || "Organizer"}
                    {event.creator?.email ? ` (${event.creator.email})` : ""}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <section>
                  <h2
                    className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                  >
                    Description
                  </h2>
                  <p
                    className={`whitespace-pre-wrap ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {event.description || "No description provided."}
                  </p>
                </section>

                <section>
                  <h2
                    className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                  >
                    Website Content
                  </h2>
                  <p
                    className={`whitespace-pre-wrap ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {event.websiteContent || "No website content provided."}
                  </p>
                </section>

                <section>
                  <h2
                    className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                  >
                    Agenda
                  </h2>
                  <p
                    className={`whitespace-pre-wrap ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {event.agenda || "No agenda provided."}
                  </p>
                </section>

                <section>
                  <h2
                    className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                  >
                    Rules
                  </h2>
                  <p
                    className={`whitespace-pre-wrap ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {event.rules || "No rules provided."}
                  </p>
                </section>
              </div>

              <div className="mt-8 flex justify-end">
                {event.creator?._id === user?.id ? (
                  <div
                    className={`text-sm font-semibold px-5 py-2 rounded-full ${darkMode ? "bg-gray-700 text-gray-400" : "bg-gray-200 text-gray-600"}`}
                  >
                    You are the event creator
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleRegister}
                    disabled={registering}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2 px-5 rounded-full transition"
                  >
                    {event.registrationFormLink
                      ? "Open Registration Form"
                      : registering
                        ? "Registering..."
                        : "Register"}
                  </button>
                )}
              </div>

              {/* Feedback Form Section */}
              {event.creator?._id !== user?.id &&
                isEventEnded() &&
                event.feedbackOpen &&
                !feedbackSubmitted && (
                  <section className="mt-10">
                    <h2
                      className={`text-2xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Share Your Feedback
                    </h2>
                    <form
                      onSubmit={handleFeedbackSubmit}
                      className={`p-6 rounded-lg ${darkMode ? "bg-gray-800" : "bg-white"} shadow-md`}
                    >
                      {/* Rating */}
                      <div className="mb-6">
                        <label
                          className={`block text-sm font-semibold mb-3 ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                        >
                          Rate this event (1-5 stars) *
                        </label>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                setFeedbackForm({
                                  ...feedbackForm,
                                  rating: star,
                                })
                              }
                              className={`text-3xl transition ${
                                star <= feedbackForm.rating
                                  ? "text-yellow-400"
                                  : darkMode
                                    ? "text-gray-600"
                                    : "text-gray-300"
                              }`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                        <p
                          className={`text-sm mt-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                        >
                          {feedbackForm.rating}/5 stars
                        </p>
                      </div>

                      {/* Comments */}
                      <div className="mb-6">
                        <label
                          htmlFor="comments"
                          className={`block text-sm font-semibold mb-2 ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                        >
                          Comments (optional)
                        </label>
                        <textarea
                          id="comments"
                          value={feedbackForm.comments}
                          onChange={(e) =>
                            setFeedbackForm({
                              ...feedbackForm,
                              comments: e.target.value,
                            })
                          }
                          placeholder="Share your thoughts about the event..."
                          rows="4"
                          className={`w-full px-4 py-2 rounded-lg border ${
                            darkMode
                              ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                              : "bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500"
                          } focus:outline-none focus:border-blue-500`}
                        />
                      </div>

                      {/* Suggestions */}
                      <div className="mb-6">
                        <label
                          htmlFor="suggestions"
                          className={`block text-sm font-semibold mb-2 ${darkMode ? "text-gray-200" : "text-gray-700"}`}
                        >
                          Suggestions for Improvement (optional)
                        </label>
                        <textarea
                          id="suggestions"
                          value={feedbackForm.suggestions}
                          onChange={(e) =>
                            setFeedbackForm({
                              ...feedbackForm,
                              suggestions: e.target.value,
                            })
                          }
                          placeholder="What could we improve for next time..."
                          rows="4"
                          className={`w-full px-4 py-2 rounded-lg border ${
                            darkMode
                              ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                              : "bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500"
                          } focus:outline-none focus:border-blue-500`}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingFeedback}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 px-4 rounded-lg transition"
                      >
                        {submittingFeedback
                          ? "Submitting..."
                          : "Submit Feedback"}
                      </button>
                    </form>
                  </section>
                )}

              {feedbackSubmitted && (
                <section className="mt-10">
                  <div
                    className={`p-6 rounded-lg border-2 ${darkMode ? "bg-green-900 border-green-600 text-green-100" : "bg-green-50 border-green-300 text-green-800"}`}
                  >
                    <p className="text-center font-semibold">
                      ✅ Thank you for your feedback!
                    </p>
                  </div>
                </section>
              )}

              {event.creator?._id !== user?.id && !isEventEnded() && (
                <section className="mt-10">
                  <p
                    className={`text-center text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                  >
                    Feedback will be available after the event ends
                  </p>
                </section>
              )}

              {event.creator?._id !== user?.id &&
                isEventEnded() &&
                !event.feedbackOpen && (
                  <section className="mt-10">
                    <p
                      className={`text-center text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      The event creator has not yet opened feedback for this
                      event
                    </p>
                  </section>
                )}

              {event.creator?._id === user?.id && (
                <section className="mt-10">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Registrations
                  </h2>

                  {loadingRegistrations ? (
                    <p className="text-gray-600">Loading registrations...</p>
                  ) : registrations.length === 0 ? (
                    <p className="text-gray-600">No registrations yet.</p>
                  ) : (
                    <div className="overflow-x-auto border rounded-lg">
                      <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 text-gray-700">
                          <tr>
                            <th className="text-left px-4 py-3 font-semibold">
                              Student Name
                            </th>
                            <th className="text-left px-4 py-3 font-semibold">
                              Email
                            </th>
                            <th className="text-left px-4 py-3 font-semibold">
                              Registered At
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {registrations.map((registration) => (
                            <tr key={registration._id} className="border-t">
                              <td className="px-4 py-3">
                                {registration.student?.name || "Unknown"}
                              </td>
                              <td className="px-4 py-3">
                                {registration.student?.email || "-"}
                              </td>
                              <td className="px-4 py-3">
                                {registration.registrationDate
                                  ? new Date(
                                      registration.registrationDate,
                                    ).toLocaleString()
                                  : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
