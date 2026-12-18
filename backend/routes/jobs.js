
const express = require("express");
const router = express.Router();

// Sample Jobs and Internship Opportunities
const opportunities = [
    {
        id: 1,
        title: "Frontend Developer Intern",
        company: "Tech Solutions",
        type: "Internship",
        skills: ["HTML", "CSS", "JavaScript", "React"],
        location: "Remote",
        duration: "3 Months",
        applyLink: "https://internshala.com"
    },
    {
        id: 2,
        title: "Backend Developer Intern",
        company: "Code Labs",
        type: "Internship",
        skills: ["Node.js", "Express.js", "MongoDB"],
        location: "Remote",
        duration: "6 Months",
        applyLink: "https://internshala.com"
    },
    {
        id: 3,
        title: "Full Stack Developer",
        company: "WebTech",
        type: "Job",
        skills: ["React", "Node.js", "MongoDB"],
        location: "Bhopal",
        duration: "Full Time",
        applyLink: "https://www.linkedin.com/jobs/"
    },
    {
        id: 4,
        title: "Python Developer Intern",
        company: "AI Solutions",
        type: "Internship",
        skills: ["Python", "Machine Learning", "AI"],
        location: "Remote",
        duration: "3 Months",
        applyLink: "https://internshala.com"
    },
    {
        id: 5,
        title: "Web Developer",
        company: "Digital World",
        type: "Job",
        skills: ["HTML", "CSS", "JavaScript", "Bootstrap"],
        location: "Bhopal",
        duration: "Full Time",
        applyLink: "https://www.linkedin.com/jobs/"
    }
];

// Get all opportunities
router.get("/", (req, res) => {
    res.json({
        success: true,
        opportunities
    });
});

// Get Jobs only
router.get("/jobs", (req, res) => {
    const jobs = opportunities.filter(
        item => item.type === "Job"
    );

    res.json({
        success: true,
        jobs
    });
});

// Get Internships only
router.get("/internships", (req, res) => {
    const internships = opportunities.filter(
        item => item.type === "Internship"
    );

    res.json({
        success: true,
        internships
    });
});

module.exports = router;
