
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const resumeRoutes = require("./routes/resume");
const jobsRoutes = require("./routes/jobs");
const savedJobsRoutes = require("./routes/savedJobs");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Make uploaded resumes accessible
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/saved-jobs", savedJobsRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Smart Resume Hub Backend Running");
});

// Start Server
async function startServer() {
    try {
        await mongoose.connect(
            process.env.MONGO_URI ||
            "mongodb://127.0.0.1:27017/Smart_Resume_hub"
        );

        console.log("MongoDB Connected Successfully");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}

startServer();
