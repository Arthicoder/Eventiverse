import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiX, FiEye } from "react-icons/fi";
import { eventAPI } from "../api/axiosConfig";
import toast from "react-hot-toast";

export const EventApprovals = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  const fetchPendingEvents = async () => {
    setLoading(true);
    try {
      const response = await eventAPI.getEvents({ status: "pending" });
      setEvents(response.data.events || []);
    } catch (error) {
      toast.error("Failed to fetch pending events");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (eventId) => {
    try {
      await eventAPI.approveEvent(eventId, { status: "approved" });
      toast.success("Event approved!");
      fetchPendingEvents();
    } catch (error) {
      toast.error("Failed to approve event");
    }
  };

  const handleReject = async (eventId) => {
    const reason = prompt("Reason for rejection:");
    if (reason) {
      try {
        await eventAPI.approveEvent(eventId, {
          status: "rejected",
          approvalComments: reason,
        });
        toast.success("Event rejected");
        fetchPendingEvents();
      } catch (error) {
        toast.error("Failed to reject event");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          Event Approvals 📋
        </h1>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading pending events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600">No pending events to approve</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <motion.div
                key={event._id}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-lg p-6 shadow-lg"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {event.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-2">
                      {event.description}
                    </p>
                  </div>

                  <div className="text-sm text-gray-600">
                    <p>
                      <span className="font-semibold">Organizer:</span>{" "}
                      {event.creator?.name}
                    </p>
                    <p>
                      <span className="font-semibold">Date:</span>{" "}
                      {new Date(event.date).toLocaleDateString()}
                    </p>
                    <p>
                      <span className="font-semibold">Type:</span>{" "}
                      {event.eventType}
                    </p>
                  </div>

                  <div className="text-sm text-gray-600">
                    <p>
                      <span className="font-semibold">Venue:</span>{" "}
                      {event.venue}
                    </p>
                    <p>
                      <span className="font-semibold">Time:</span> {event.time}
                    </p>
                  </div>

                  <div className="flex gap-2 justify-end items-start">
                    <button
                      onClick={() => handleApprove(event._id)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                    >
                      <FiCheck /> Approve
                    </button>
                    <button
                      onClick={() => handleReject(event._id)}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
                    >
                      <FiX /> Reject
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

export default EventApprovals;
