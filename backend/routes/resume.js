const express = require("express");
const multer = require("multer");
const path = require("path");

const cloudinary = require("../config/cloudinary");
const Resume = require("../models/resume");
const verifyToken = require("../middleware/auth");

const readPdfText = require("../utils/readPdfText");
const extractSkills = require("../utils/skillExtractor");

const router = express.Router();

const BACKEND_URL =
    process.env.BACKEND_URL || "https://smart-resume-hub.onrender.com";

// PDF Upload Settings
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed"));
        }
    }
});

// Upload PDF to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const publicId =
            `${Date.now()}-${path.parse(file.originalname).name}.pdf`;

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "Smart-Resume-Hub",
                resource_type: "raw",
                public_id: publicId,
                access_control: [
                    { access_type: "anonymous" }
                ]
            },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

// Get user's resumes
router.get("/my-resumes", verifyToken, async (req, res) => {
    try {
        const resumes = await Resume.find({
            user: req.user.id
        }).sort({ uploadedAt: -1 });

        res.status(200).json({ resumes });

    } catch (error) {
        console.log("Fetch error:", error);

        res.status(500).json({
            message: "Unable to fetch resumes"
        });
    }
});

// Upload Resume with Skill Extraction
router.post("/upload", verifyToken, upload.single("resume"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a resume"
            });
        }

        // Extract text from PDF
        const pdfText = await readPdfText(req.file.buffer);

        // Extract skills from resume text
        const extractedSkills = extractSkills(pdfText);

        // Upload PDF to Cloudinary
        const result = await uploadToCloudinary(req.file);

        const newResume = new Resume({
            user: req.user.id,
            originalName: req.file.originalname,
            filename: result.public_id,
            fileUrl: result.secure_url,
            shareLink: "pending",
            skills: extractedSkills
        });

        await newResume.save();

        newResume.shareLink =
            `${BACKEND_URL}/api/resume/view/${newResume._id}`;

        await newResume.save();

        res.status(201).json({
            message: "Resume uploaded successfully!",
            filename: result.public_id,
            shareLink: newResume.shareLink,
            skills: extractedSkills
        });

    } catch (error) {
        console.log("Upload error:", error);

        res.status(500).json({
            message: "Resume upload failed"
        });
    }
});

// Public Resume View - Count Views
router.get("/view/:id", async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume || !resume.fileUrl) {
            return res.status(404).send(
                "Resume not found. Please upload the resume again."
            );
        }

        resume.views += 1;
        await resume.save();

        res.redirect(resume.fileUrl);

    } catch (error) {
        console.log("View error:", error);

        res.status(500).send("Unable to open resume");
    }
});

// Public Resume Download - Count Downloads
router.get("/download/:id", async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume || !resume.fileUrl) {
            return res.status(404).send(
                "Resume not found. Please upload the resume again."
            );
        }

        resume.downloads += 1;
        await resume.save();

        res.redirect(resume.fileUrl);

    } catch (error) {
        console.log("Download error:", error);

        res.status(500).send("Unable to download resume");
    }
});

// Delete Resume
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        if (resume.filename) {
            await cloudinary.uploader.destroy(
                resume.filename,
                { resource_type: "raw" }
            );
        }

        await Resume.deleteOne({
            _id: resume._id
        });

        res.status(200).json({
            message: "Resume deleted successfully!"
        });

    } catch (error) {
        console.log("Delete error:", error);

        res.status(500).json({
            message: "Unable to delete resume"
        });
    }
});

// Update Resume with Skill Re-Extraction
router.put("/update/:id", verifyToken, upload.single("resume"), async (req, res) => {
    try {
        const resume = await Resume.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select a new PDF resume"
            });
        }

        // Extract text and skills from new PDF
        const pdfText = await readPdfText(req.file.buffer);
        const extractedSkills = extractSkills(pdfText);

        // Upload new PDF
        const result = await uploadToCloudinary(req.file);

        // Delete old PDF
        if (resume.filename) {
            await cloudinary.uploader.destroy(
                resume.filename,
                { resource_type: "raw" }
            );
        }

        resume.originalName = req.file.originalname;
        resume.filename = result.public_id;
        resume.fileUrl = result.secure_url;
        resume.skills = extractedSkills;

        resume.views = 0;
        resume.downloads = 0;

        resume.shareLink =
            `${BACKEND_URL}/api/resume/view/${resume._id}`;

        await resume.save();

        res.status(200).json({
            message: "Resume updated successfully!",
            shareLink: resume.shareLink,
            skills: extractedSkills
        });

    } catch (error) {
        console.log("Update error:", error);

        res.status(500).json({
            message: "Resume update failed"
        });
    }
});

module.exports = router;