
const express = require("express");
const router = express.Router();

const User = require("../models/user");
const verifyToken = require("../middleware/auth");

// Save a job or internship
router.post("/save", verifyToken, async (req, res) => {
    try {
        const { opportunityId, title, company, type, applyLink } = req.body;

        if (!opportunityId || !title || !company || !type || !applyLink) {
            return res.status(400).json({
                message: "Opportunity details are required."
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        if (!user.savedJobs) {
            user.savedJobs = [];
        }

        const alreadySaved = user.savedJobs.some(
            job => job.opportunityId === opportunityId
        );

        if (alreadySaved) {
            return res.status(400).json({
                message: "Opportunity already saved."
            });
        }

        user.savedJobs.push({
            opportunityId,
            title,
            company,
            type,
            applyLink,
            savedAt: new Date()
        });

        await user.save();

        res.json({
            success: true,
            message: "Opportunity saved successfully."
        });

    } catch (error) {
        console.error("Save job error:", error);

        res.status(500).json({
            message: "Unable to save opportunity."
        });
    }
});

// Get saved jobs
router.get("/", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.json({
            success: true,
            savedJobs: user.savedJobs || []
        });

    } catch (error) {
        console.error("Get saved jobs error:", error);

        res.status(500).json({
            message: "Unable to get saved opportunities."
        });
    }
});

// Remove saved job
router.delete("/:opportunityId", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        user.savedJobs = (user.savedJobs || []).filter(
            job => job.opportunityId !== req.params.opportunityId
        );

        await user.save();

        res.json({
            success: true,
            message: "Saved opportunity removed."
        });

    } catch (error) {
        console.error("Remove saved job error:", error);

        res.status(500).json({
            message: "Unable to remove saved opportunity."
        });
    }
});

module.exports = router;