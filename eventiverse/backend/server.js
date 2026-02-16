require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const User = require("./models/User");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.static("public"));

// MongoDB Connection
const seedAdminAndRoles = async () => {
  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@gmail.com"
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin@123";

  await User.updateMany({ role: "faculty" }, { $set: { role: "student" } });

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Admin",
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      emailVerified: true,
    });
    console.log(`Admin seeded: ${adminEmail}`);
  } else if (existingAdmin.role !== "admin") {
    existingAdmin.role = "admin";
    existingAdmin.emailVerified = true;
    await existingAdmin.save();
  }
};

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("MongoDB connected");
    await seedAdminAndRoles();
  })
  .catch((err) => console.log("MongoDB error:", err));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/registrations", require("./routes/registrations"));
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/feedback", require("./routes/feedback"));
app.use("/api/reports", require("./routes/reports"));
app.use("/api/users", require("./routes/users"));
app.use("/api/chat", require("./routes/chatbot"));
app.use("/api/notifications", require("./routes/notifications"));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
