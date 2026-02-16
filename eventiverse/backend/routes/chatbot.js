const express = require("express");
const { chatbot } = require("../controllers/chatbotController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, chatbot);

module.exports = router;
