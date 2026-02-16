import React, { useState, useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { Chatbot } from "./components/Chatbot";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { VerifyEmail } from "./pages/VerifyEmail";
import { StudentDashboard } from "./pages/StudentDashboard";
import { FacultyDashboard } from "./pages/FacultyDashboard";
import { CreateEvent } from "./pages/CreateEvent";
import { EventsList } from "./pages/EventsList";
import { EventDetails } from "./pages/EventDetails";
import { MyEvents } from "./pages/MyEvents";
import { MyCreatedEvents } from "./pages/MyCreatedEvents";
import { EventApprovals } from "./pages/EventApprovals";
import { AdminEventsList } from "./pages/AdminEventsList";
import { UserManagement } from "./pages/UserManagement";
import { AuthContext, AuthProvider } from "./context/AuthContext";
import { EventProvider } from "./context/EventContext";
import { Toaster } from "react-hot-toast";

const ProtectedRoute = ({ children, requiredRoles }) => {
  const { user, token } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

const Dashboard = ({ user }) => {
  if (user?.role === "admin") return <FacultyDashboard />;
  return <StudentDashboard />;
};

const MainApp = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, token } = useContext(AuthContext);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  if (!token) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster />
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-gray-100">
        <Sidebar
          role={user?.role}
          isOpen={sidebarOpen}
          toggleSidebar={toggleSidebar}
        />

        <div className="flex-1 flex flex-col">
          <Navbar toggleSidebar={toggleSidebar} />

          <main className="flex-1 overflow-auto">
            <Routes>
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard user={user} />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/create-event"
                element={
                  <ProtectedRoute requiredRoles={["student"]}>
                    <CreateEvent />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/events"
                element={
                  <ProtectedRoute>
                    <EventsList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/events/:id"
                element={
                  <ProtectedRoute>
                    <EventDetails />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-events"
                element={
                  <ProtectedRoute>
                    <MyEvents />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-created"
                element={
                  <ProtectedRoute>
                    <MyCreatedEvents />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/approvals"
                element={
                  <ProtectedRoute requiredRoles={["admin"]}>
                    <EventApprovals />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin-events"
                element={
                  <ProtectedRoute requiredRoles={["admin"]}>
                    <AdminEventsList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/users"
                element={
                  <ProtectedRoute requiredRoles={["admin"]}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />

              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>

        <Chatbot />
      </div>

      <Toaster position="top-right" />
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <EventProvider>
        <MainApp />
      </EventProvider>
    </AuthProvider>
  );
}

export default App;
