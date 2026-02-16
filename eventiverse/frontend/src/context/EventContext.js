import React, { createContext, useState } from "react";

export const EventContext = createContext();

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <EventContext.Provider
      value={{
        events,
        setEvents,
        myEvents,
        setMyEvents,
        selectedEvent,
        setSelectedEvent,
        loading,
        setLoading,
      }}
    >
      {children}
    </EventContext.Provider>
  );
};
