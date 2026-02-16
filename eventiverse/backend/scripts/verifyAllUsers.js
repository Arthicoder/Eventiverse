const mongoose = require("mongoose");
const User = require("../models/User");
require("dotenv").config({ path: "./.env" });

const verifyAllUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected");

    const result = await User.updateMany(
      { emailVerified: false },
      { $set: { emailVerified: true } },
    );

    console.log(
      `\n✓ Updated ${result.modifiedCount} users to emailVerified: true`,
    );

    const allUsers = await User.find({}).select(
      "name email emailVerified role",
    );
    console.log("\nAll Users:");
    allUsers.forEach((user) => {
      console.log(
        `- ${user.email} (${user.role}) - Verified: ${user.emailVerified}`,
      );
    });

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
};

verifyAllUsers();
