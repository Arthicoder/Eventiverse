const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const adminEmail = (
      process.env.ADMIN_EMAIL || "admin@gmail.com"
    ).toLowerCase();
    const normalizedEmail = String(email || "").toLowerCase();
    const resolvedRole = normalizedEmail === adminEmail ? "admin" : "student";

    let user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(20).toString("hex");

    user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: resolvedRole,
      verificationToken,
      verificationExpires: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    });

    // Send verification email (in dev mode, skip actual email and just log token)
    const verificationLink = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

    if (process.env.NODE_ENV === "development") {
      console.log(`\n${"=".repeat(60)}`);
      console.log(`✉️  EMAIL VERIFICATION TOKEN`);
      console.log(`${"=".repeat(60)}`);
      console.log(`📧 Email: ${email}`);
      console.log(`🔑 Token: ${verificationToken}`);
      console.log(`🔗 Link: ${verificationLink}`);
      console.log(`${"=".repeat(60)}\n`);
    } else {
      // Production: Send actual email
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const mailOptions = {
          from: process.env.SMTP_USER,
          to: email,
          subject: "Email Verification - Eventiverse",
          html: `
            <h2>Verify Your Email</h2>
            <p>Hello ${name},</p>
            <p>Thank you for registering with Eventiverse!</p>
            <p>Click the link below to verify your email:</p>
            <a href="${verificationLink}" style="background-color: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
              Verify Email
            </a>
            <p>This link expires in 24 hours.</p>
            <p>If you did not register, please ignore this email.</p>
          `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`✓ Verification email sent to ${email}`);
      } catch (emailError) {
        console.log(`⚠ Email sending failed: ${emailError.message}`);
      }
    }

    res.status(201).json({
      success: true,
      message: "User registered. Please check your email to verify.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      // For development/testing - remove in production
      ...(process.env.NODE_ENV === "development" && {
        verificationToken: verificationToken,
        testMessage: "Token provided for testing purposes",
      }),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify email
// @route   POST /api/auth/verify-email
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const user = await User.findOne({
      verificationToken: token,
      verificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired token" });
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Email verified successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || "").toLowerCase();

    if (!normalizedEmail || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide email and password" });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    // In development, allow login without email verification
    if (!user.emailVerified && process.env.NODE_ENV === "production") {
      return res
        .status(403)
        .json({ success: false, message: "Please verify your email first" });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Logout user
// @route   GET /api/auth/logout
exports.logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};
