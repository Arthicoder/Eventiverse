import React, { useState, useContext, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { eventAPI } from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";

export const CreateEvent = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const darkMode = localStorage.getItem("darkMode") === "true";
  const [step, setStep] = useState(1);
  const [createdEventId, setCreatedEventId] = useState("");
  const [createdEvent, setCreatedEvent] = useState(null);
  const [awaitingApproval, setAwaitingApproval] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    eventType: "workshop",
    domain: "ece",
    district: "",
    date: "",
    time: "",
    venue: "",
    location: "",
    description: "",
    registrationFormLink: "",
  });

  const [contentData, setContentData] = useState({
    posterImage: "",
    websiteContent: "",
    agenda: "",
    rules: "",
  });

  const labelClass = `block font-semibold mb-2 ${darkMode ? "text-gray-200" : "text-gray-700"}`;
  const fieldClass = `w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
    darkMode
      ? "bg-gray-900 text-gray-100 border-gray-700"
      : "bg-white text-gray-900 border-gray-200"
  }`;

  const domainOptions = [
    { value: "ece", label: "ECE" },
    { value: "cse", label: "CSE" },
    { value: "eee", label: "EEE" },
    { value: "it", label: "IT" },
    { value: "mechanical", label: "Mechanical" },
    { value: "civil", label: "Civil" },
    { value: "dance", label: "Dance" },
    { value: "music", label: "Music" },
    { value: "arts", label: "Arts" },
    { value: "sports", label: "Sports" },
    { value: "other", label: "Other" },
  ];

  const districtOptions = [
    "Coimbatore",
    "Madurai",
    "Chennai",
    "Erode",
    "Selam",
    "Thanjavur",
  ];

  const getTomorrowDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  useEffect(() => {
    const eventId = searchParams.get("eventId");
    if (eventId) {
      loadEventForContent(eventId);
    }
  }, [searchParams]);

  const loadEventForContent = async (eventId) => {
    try {
      const response = await eventAPI.getEvent(eventId);
      const event = response.data?.event;
      if (!event) return;

      setCreatedEventId(event._id);
      setCreatedEvent(event);

      if (event.status === "approved") {
        setAwaitingApproval(false);
        setStep(2);
      } else {
        setAwaitingApproval(true);
        setStep(1);
      }
    } catch (error) {
      toast.error("Failed to load event details");
    }
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleContentChange = (e) => {
    setContentData({ ...contentData, [e.target.name]: e.target.value });
  };

  const handlePosterFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2MB or smaller");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setContentData({ ...contentData, posterImage: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitStep1 = async (e) => {
    e.preventDefault();
    try {
      if (formData.date) {
        const selectedDate = new Date(formData.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const minDate = new Date(today);
        minDate.setDate(minDate.getDate() + 1);

        if (selectedDate < minDate) {
          toast.error("Event date must be from tomorrow onward");
          return;
        }
      }

      const response = await eventAPI.createEvent(formData);
      const event = response.data?.event;
      if (event) {
        setCreatedEventId(event._id);
        setCreatedEvent(event);
        setAwaitingApproval(true);
      }
      toast.success("Event created! Waiting for admin approval...");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create event");
    }
  };

  const checkApprovalStatus = async () => {
    if (!createdEventId) return;
    try {
      setCheckingStatus(true);
      const response = await eventAPI.getEvent(createdEventId);
      const event = response.data?.event;
      if (!event) return;

      setCreatedEvent(event);

      if (event.status === "approved") {
        setAwaitingApproval(false);
        setStep(2);
        toast.success("Event approved! Add content now.");
      } else if (event.status === "rejected") {
        toast.error("Event rejected. Contact admin for details.");
      } else {
        toast("Still pending approval.");
      }
    } catch (error) {
      toast.error("Failed to check approval status");
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleSubmitStep2 = async (e) => {
    e.preventDefault();
    try {
      if (!createdEventId) {
        toast.error("Missing event details. Try again.");
        return;
      }
      await eventAPI.updateEventContent(createdEventId, contentData);
      toast.success("Event content submitted!");
      setContentData({
        posterImage: "",
        websiteContent: "",
        agenda: "",
        rules: "",
      });
      navigate("/events");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit content");
    }
  };

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"} p-4 md:p-8`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <h1
          className={`text-3xl font-bold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Create Event
        </h1>

        {/* Step Indicator */}
        <div className="flex gap-4 mb-8">
          <div
            className={`flex-1 h-2 rounded-lg ${step >= 1 ? "bg-blue-500" : "bg-gray-300"}`}
          ></div>
          <div
            className={`flex-1 h-2 rounded-lg ${step >= 2 ? "bg-blue-500" : "bg-gray-300"}`}
          ></div>
        </div>

        {/* Step 1: Event Details */}
        {step === 1 && !createdEventId && (
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={handleSubmitStep1}
            className={`rounded-lg p-8 shadow-lg space-y-4 ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Event Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Event Type
                </label>
                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleFormChange}
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="fest">Fest</option>
                  <option value="hackathon">Hackathon</option>
                  <option value="conference">Conference</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleFormChange}
                  min={getTomorrowDateString()}
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Domain
                </label>
                <select
                  name="domain"
                  value={formData.domain}
                  onChange={handleFormChange}
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {domainOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  District
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleFormChange}
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select district</option>
                  {districtOptions.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Time</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleFormChange}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>Venue</label>
                <input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleFormChange}
                  className={fieldClass}
                  placeholder="e.g., Auditorium, Lab 5"
                />
              </div>

              <div>
                <label className={labelClass}>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleFormChange}
                  className={fieldClass}
                  placeholder="e.g., Building A, Room 301"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="4"
              ></textarea>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Registration Form Link (optional)
              </label>
              <input
                type="url"
                name="registrationFormLink"
                value={formData.registrationFormLink}
                onChange={handleFormChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://forms.google.com/..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition"
            >
              Submit for Approval
            </button>
          </motion.form>
        )}

        {awaitingApproval && createdEventId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`rounded-lg p-8 shadow-lg ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <p className="text-yellow-700 font-semibold mb-2">
              ⏳ Waiting for admin approval
            </p>
            <p className="text-gray-600 mb-4">
              {createdEvent?.title || "Your event"} is still pending approval.
            </p>
            <button
              type="button"
              onClick={checkApprovalStatus}
              disabled={checkingStatus}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              {checkingStatus ? "Checking..." : "Check Approval Status"}
            </button>
          </motion.div>
        )}

        {/* Step 2: Event Content (After Approval) */}
        {step === 2 && (
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={handleSubmitStep2}
            className={`rounded-lg p-8 shadow-lg space-y-4 ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <p className="text-green-600 font-semibold mb-4">
              ✓ Event approved! Now add content:
            </p>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Event Poster Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePosterFileChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-gray-500 text-sm mt-1">
                Upload a JPG/PNG image (max 2MB).
              </p>
              {contentData.posterImage && (
                <img
                  src={contentData.posterImage}
                  alt="Poster preview"
                  className="mt-3 h-48 w-full object-cover rounded-lg border"
                />
              )}
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Website Content
              </label>
              <textarea
                name="websiteContent"
                value={contentData.websiteContent}
                onChange={handleContentChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              ></textarea>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Detailed Agenda
              </label>
              <textarea
                name="agenda"
                value={contentData.agenda}
                onChange={handleContentChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              ></textarea>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Rules / Instructions
              </label>
              <textarea
                name="rules"
                value={contentData.rules}
                onChange={handleContentChange}
                className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition"
            >
              Publish Event
            </button>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
};
