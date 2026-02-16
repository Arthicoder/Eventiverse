const Event = require("../models/Event");
const Registration = require("../models/Registration");

// Helper function to extract event name from various query formats
const extractEventName = (query) => {
  const lowerQuery = query.toLowerCase();
  let eventName = "";

  // Try different patterns
  if (lowerQuery.includes("when is")) {
    eventName = query.split(/when\s+is\s+/i)[1] || "";
  } else if (lowerQuery.includes("is")) {
    eventName = query.split(/\s+is\s+/)[1] || "";
  } else if (lowerQuery.includes("for")) {
    eventName = query.split(/\s+for\s+/)[1] || "";
  } else if (lowerQuery.includes("about")) {
    eventName = query.split(/\s+about\s+/)[1] || "";
  }

  // Clean up: remove punctuation and trim
  eventName = eventName
    ?.replace(/[?.!,;:]/g, "")
    .trim() || "";

  return eventName;
};

// @desc    Chatbot - Answer queries
// @route   POST /api/chat
exports.chatbot = async (req, res) => {
  try {
    const { query } = req.body;
    const userId = req.user.id;

    let response = "";

    // Parse natural language queries
    const lowerQuery = query.toLowerCase();

    if (
      lowerQuery.includes("upcoming") ||
      lowerQuery.includes("next") ||
      lowerQuery.includes("events")
    ) {
      const events = await Event.find({
        status: "approved",
        date: { $gte: Date.now() },
      })
        .sort({ date: 1 })
        .limit(5);

      if (events.length === 0) {
        response = "No upcoming events found.";
      } else {
        response = "Upcoming Events:\n";
        events.forEach((e) => {
          response += `- ${e.title} on ${new Date(e.date).toLocaleDateString()} at ${e.time || "TBA"}\n`;
        });
      }
    } else if (
      lowerQuery.includes("my events") ||
      lowerQuery.includes("registered events")
    ) {
      const registrations = await Registration.find({
        student: userId,
      }).populate("event");

      if (registrations.length === 0) {
        response = "You are not registered for any events.";
      } else {
        response = "Your Registered Events:\n";
        registrations.forEach((r) => {
          if (r.event) {
            response += `- ${r.event.title} on ${new Date(r.event.date).toLocaleDateString()}\n`;
          }
        });
      }
    } else if (
      lowerQuery.includes("am i registered") ||
      lowerQuery.includes("registered for")
    ) {
      // Extract event name from query
      const eventName = extractEventName(query);

      if (!eventName || eventName.length < 2) {
        response =
          "Please specify which event. Try asking 'am i registered for CodeXO?' or 'registered events'";
      } else {
        const event = await Event.findOne({
          title: { $regex: eventName, $options: "i" },
        });

        if (!event) {
          response = `Event "${eventName}" not found. Ask for 'upcoming events' to see available options.`;
        } else {
          const registration = await Registration.findOne({
            event: event._id,
            student: userId,
          });
          response = registration
            ? `Yes, you are registered for ${event.title}.`
            : `No, you are not registered for ${event.title}.`;
        }
      }
    } else if (lowerQuery.includes("time") || lowerQuery.includes("when")) {
      const eventName = extractEventName(query);

      if (!eventName || eventName.length < 2) {
        response =
          "Please specify which event. Try asking 'when is CodeXO?' or list 'upcoming events'";
      } else {
        const event = await Event.findOne({
          title: { $regex: eventName, $options: "i" },
        });

        if (!event) {
          response = `Event "${eventName}" not found. Ask for 'upcoming events' to see available options.`;
        } else {
          response = `${event.title} is on ${new Date(event.date).toLocaleDateString()} at ${event.time || "TBA"}`;
        }
      }
    } else if (
      lowerQuery.includes("detail") ||
      lowerQuery.includes("about") ||
      lowerQuery.includes("info")
    ) {
      const eventName = extractEventName(query);

      if (!eventName || eventName.length < 2) {
        response = "Please specify which event. Try asking 'details about CodeXO?'";
      } else {
        const event = await Event.findOne({
          title: { $regex: eventName, $options: "i" },
        });

        if (!event) {
          response = `Event "${eventName}" not found. Ask for 'upcoming events' to see available options.`;
        } else {
          response = `${event.title}\nType: ${event.eventType}\nDate: ${new Date(event.date).toLocaleDateString()} at ${event.time || "TBA"}\nVenue: ${event.venue || "TBA"}\nDomain: ${event.domain || "General"}`;
        }
      }
    } else {
      response =
        "I can help you with:\n- 'upcoming events' - List all upcoming events\n- 'when is [event]?' - Event timing\n- 'am i registered for [event]?' - Check registration\n- 'my registered events' - Your events\n- 'details about [event]' - Event information";
    }

    res.status(200).json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
        "I can help you with:\n- Upcoming events\n- Your registered events\n- Event details\n- Event timings";
    }

    res.status(200).json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
