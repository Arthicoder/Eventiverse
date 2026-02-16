const express = require("express");
const {
  getAllUsers,
  getUserProfile,
  updateUserProfile,
} = require("../controllers/userController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, authorize("admin"), getAllUsers);
router.get("/:id", protect, getUserProfile);
router.put("/:id", protect, updateUserProfile);

module.exports = router;
