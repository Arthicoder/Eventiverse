import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiCalendar, FiMapPin, FiUsers } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { eventAPI, registrationAPI } from "../api/axiosConfig";
import toast from "react-hot-toast";

export const EventsList = () => {
  const navigate = useNavigate();
  const darkMode = localStorage.getItem("darkMode") === "true";
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    eventType: "",
    domain: "",
    district: "",
    status: "approved",
    contentReady: "true",
  });
  const [filterOptions, setFilterOptions] = useState({
    domains: [],
    districts: [],
    eventTypes: [],
  });

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  useEffect(() => {
    fetchFilterOptions();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (!filters.domain) {
        delete params.domain;
      }
      if (!filters.district) {
        delete params.district;
      }
      if (!filters.eventType) {
        delete params.eventType;
      }

      const response = await eventAPI.getEvents(params);
      setEvents(response.data.events || []);
    } catch (error) {
      toast.error("Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const response = await eventAPI.getEventFilters({
        status: filters.status,
        contentReady: filters.contentReady,
      });
      setFilterOptions({
        domains: response.data?.domains || [],
        districts: response.data?.districts || [],
        eventTypes: response.data?.eventTypes || [],
      });
    } catch (error) {
      toast.error("Failed to load filter options");
    }
  };

  const domainOptions = filterOptions.domains.length
    ? filterOptions.domains
    : [
        { value: "ece", count: 0 },
        { value: "cse", count: 0 },
        { value: "eee", count: 0 },
        { value: "it", count: 0 },
        { value: "mechanical", count: 0 },
        { value: "civil", count: 0 },
        { value: "dance", count: 0 },
        { value: "music", count: 0 },
        { value: "arts", count: 0 },
        { value: "sports", count: 0 },
        { value: "other", count: 0 },
      ];

  const eventTypeOptions = filterOptions.eventTypes.length
    ? filterOptions.eventTypes
    : [
        { value: "workshop", count: 0 },
        { value: "seminar", count: 0 },
        { value: "fest", count: 0 },
        { value: "hackathon", count: 0 },
        { value: "conference", count: 0 },
        { value: "other", count: 0 },
      ];

  const normalizedDomains = domainOptions.filter((option) => option?.value);
  const normalizedDistricts = filterOptions.districts.filter(
    (option) => option?.value,
  );
  const normalizedEventTypes = eventTypeOptions.filter(
    (option) => option?.value,
  );

  const handleRegister = async (eventId) => {
    try {
      await registrationAPI.registerEvent({ eventId });
      toast.success("Registered successfully!");
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"} p-4 md:p-8`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header Section */}
        <div className="mb-8">
          <h1
            className={`text-4xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"}`}
          >
            Browse Events 🎉
          </h1>
          <p
            className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}
          >
            Discover and register for upcoming college events
          </p>
        </div>

        {/* Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl p-6 mb-8 ${darkMode ? "bg-gray-800" : "bg-white"} shadow-md border ${darkMode ? "border-gray-700" : "border-gray-100"}`}
        >
          <h3
            className={`text-sm font-bold mb-4 ${darkMode ? "text-gray-200" : "text-gray-800"}`}
          >
            Filter Events
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Event Type Filter */}
            <div className="space-y-2">
              <label
                className={`block text-xs font-semibold uppercase tracking-wide ${darkMode ? "text-gray-300" : "text-gray-700"}`}
              >
                Event Type
              </label>
              <select
                value={filters.eventType}
                onChange={(e) =>
                  setFilters({ ...filters, eventType: e.target.value })
                }
                className={`w-full h-10 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${darkMode ? "bg-gray-900 text-gray-100 border-gray-600 hover:border-gray-500" : "bg-white text-gray-900 border-gray-300 hover:border-gray-400"}`}
              >
                <option value="">All Types</option>
                {normalizedEventTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {(option.value || "").charAt(0).toUpperCase() +
                      (option.value || "").slice(1)}{" "}
                    ({option.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Domain Filter */}
            <div className="space-y-2">
              <label
                className={`block text-xs font-semibold uppercase tracking-wide ${darkMode ? "text-gray-300" : "text-gray-700"}`}
              >
                Domain
              </label>
              <select
                value={filters.domain}
                onChange={(e) =>
                  setFilters({ ...filters, domain: e.target.value })
                }
                className={`w-full h-10 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${darkMode ? "bg-gray-900 text-gray-100 border-gray-600 hover:border-gray-500" : "bg-white text-gray-900 border-gray-300 hover:border-gray-400"}`}
              >
                <option value="">All Domains</option>
                {normalizedDomains.map((option) => (
                  <option key={option.value} value={option.value}>
                    {(option.value || "").toUpperCase()} ({option.count})
                  </option>
                ))}
              </select>
            </div>

            {/* District Filter */}
            <div className="space-y-2">
              <label
                className={`block text-xs font-semibold uppercase tracking-wide ${darkMode ? "text-gray-300" : "text-gray-700"}`}
              >
                District
              </label>
              <select
                value={filters.district}
                onChange={(e) =>
                  setFilters({ ...filters, district: e.target.value })
                }
                className={`w-full h-10 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${darkMode ? "bg-gray-900 text-gray-100 border-gray-600 hover:border-gray-500" : "bg-white text-gray-900 border-gray-300 hover:border-gray-400"}`}
              >
                <option value="">All Districts</option>
                {normalizedDistricts.map((option) => (
                  <option key={option.value} value={option.value}>
                    {(option.value || "").toString()} ({option.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Button */}
            <div className="space-y-2 flex flex-col justify-end">
              <button
                onClick={() =>
                  setFilters({
                    eventType: "",
                    domain: "",
                    district: "",
                    status: "approved",
                    contentReady: "true",
                  })
                }
                className={`w-full h-10 rounded-lg font-semibold text-sm transition ${darkMode ? "bg-gray-700 hover:bg-gray-600 text-gray-100" : "bg-gray-200 hover:bg-gray-300 text-gray-900"}`}
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Active Filters Summary */}
          {(filters.eventType || filters.domain || filters.district) && (
            <div
              className={`mt-4 pt-4 border-t ${darkMode ? "border-gray-700" : "border-gray-200"}`}
            >
              <p
                className={`text-xs font-semibold mb-2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                Active Filters:
              </p>
              <div className="flex flex-wrap gap-2">
                {filters.eventType && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? "bg-blue-900 text-blue-200" : "bg-blue-100 text-blue-800"}`}
                  >
                    Type: {filters.eventType}
                  </span>
                )}
                {filters.domain && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? "bg-indigo-900 text-indigo-200" : "bg-indigo-100 text-indigo-800"}`}
                  >
                    Domain: {filters.domain.toUpperCase()}
                  </span>
                )}
                {filters.district && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? "bg-amber-900 text-amber-200" : "bg-amber-100 text-amber-800"}`}
                  >
                    {filters.district}
                  </span>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Events Grid */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`rounded-xl p-12 text-center ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div
              className={`inline-block text-3xl mb-4 ${darkMode ? "text-gray-600" : "text-gray-400"}`}
            >
              ⏳
            </div>
            <p
              className={`text-lg font-semibold ${darkMode ? "text-gray-300" : "text-gray-700"}`}
            >
              Loading events...
            </p>
          </motion.div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`rounded-xl p-12 text-center ${darkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div className="inline-block text-5xl mb-4">🎪</div>
            <h3
              className={`text-xl font-bold mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}
            >
              No events found
            </h3>
            <p className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
              {filters.eventType ||
              filters.domain.length > 0 ||
              filters.district
                ? "Try adjusting your filters"
                : "Check back soon for upcoming events!"}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <motion.div
                key={event._id}
                whileHover={{ y: -4 }}
                onClick={() => navigate(`/events/${event._id}`)}
                className={`rounded-2xl overflow-hidden shadow-md border cursor-pointer transition-all ${darkMode ? "bg-gray-800 border-gray-700 hover:border-gray-600" : "bg-white border-gray-100 hover:border-gray-200"}`}
              >
                <div
                  className={darkMode ? "h-40 bg-gray-900" : "h-40 bg-gray-100"}
                >
                  {event.posterImage ? (
                    <img
                      src={event.posterImage}
                      alt={event.title}
                      className="w-full h-40 object-cover"
                    />
                  ) : (
                    <div
                      className={
                        darkMode
                          ? "w-full h-40 flex items-center justify-center text-gray-500"
                          : "w-full h-40 flex items-center justify-center text-gray-400"
                      }
                    >
                      No poster available
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between mb-2 gap-2">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full uppercase ${darkMode ? "bg-blue-900 text-blue-200" : "bg-blue-100 text-blue-800"}`}
                    >
                      {event.eventType}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${darkMode ? "bg-green-900 text-green-200" : "bg-green-100 text-green-800"}`}
                    >
                      {event.status}
                    </span>
                  </div>

                  <h3
                    className={`text-lg font-bold mb-2 line-clamp-2 ${darkMode ? "text-white" : "text-gray-900"}`}
                  >
                    {event.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 text-xs mb-2">
                    {event.domain && (
                      <span
                        className={`px-2 py-1 rounded-full uppercase ${darkMode ? "bg-indigo-900 text-indigo-200" : "bg-indigo-100 text-indigo-700"}`}
                      >
                        {event.domain}
                      </span>
                    )}
                    {event.district && (
                      <span
                        className={`px-2 py-1 rounded-full ${darkMode ? "bg-amber-900 text-amber-200" : "bg-amber-100 text-amber-700"}`}
                      >
                        {event.district}
                      </span>
                    )}
                  </div>

                  <div
                    className={`space-y-2 text-sm ${darkMode ? "text-gray-300" : "text-gray-600"}`}
                  >
                    <div className="flex items-center gap-2">
                      <FiMapPin
                        size={16}
                        className={darkMode ? "text-red-400" : "text-red-500"}
                      />
                      <span className="line-clamp-1">{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiCalendar
                        size={16}
                        className={
                          darkMode ? "text-green-400" : "text-green-600"
                        }
                      />
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiUsers
                        size={16}
                        className={darkMode ? "text-blue-400" : "text-blue-600"}
                      />
                      <span>{event.registrationCount} registered</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRegister(event._id);
                      }}
                      className={`font-semibold py-2 px-5 rounded-full transition ${darkMode ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
                    >
                      Register
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
