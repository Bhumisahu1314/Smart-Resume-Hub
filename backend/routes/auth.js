const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/user");
const sendOtpEmail = require("../utils/sendOtpEmail");

const router = express.Router();

// SEND OTP API
router.post("/send-otp", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser && existingUser.isVerified) {
            return res.status(409).json({
                message: "Email already registered. Please login."
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const hashedPassword = await bcrypt.hash(password, 10);

        let user;

        if (existingUser) {
            existingUser.name = name.trim();
            existingUser.password = hashedPassword;
            existingUser.otpHash = otpHash;
            existingUser.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

            user = await existingUser.save();
        } else {
            user = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                isVerified: false,
                otpHash,
                otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000)
            });
        }

        await sendOtpEmail(normalizedEmail, otp);

        res.status(200).json({
            message: "OTP sent to your email. Please verify within 5 minutes."
        });

    } catch (error) {
        console.error("Send OTP error:", error);

        res.status(500).json({
            message: "Unable to send OTP. Please check email configuration."
        });
    }
});


// VERIFY OTP API
router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "Signup request not found. Please request OTP again."
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Email is already verified. Please login."
            });
        }

        if (!user.otpHash || !user.otpExpiresAt) {
            return res.status(400).json({
                message: "Please request a new OTP."
            });
        }

        if (user.otpExpiresAt < new Date()) {
            user.otpHash = null;
            user.otpExpiresAt = null;
            await user.save();

            return res.status(400).json({
                message: "OTP expired. Please request a new OTP."
            });
        }

        const enteredOtpHash = crypto
            .createHash("sha256")
            .update(otp.toString())
            .digest("hex");

        if (enteredOtpHash !== user.otpHash) {
            return res.status(401).json({
                message: "Invalid OTP. Please try again."
            });
        }

        user.isVerified = true;
        user.otpHash = null;
        user.otpExpiresAt = null;

        await user.save();

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Email verified and registration successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Verify OTP error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// LOGIN API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email first."
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;