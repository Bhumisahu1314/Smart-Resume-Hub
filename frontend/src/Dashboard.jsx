
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = user.name || "User";

    const [resumes, setResumes] = useState([]);
    const [savedJobs, setSavedJobs] = useState([]);
    const [message, setMessage] = useState("Loading...");
    const [selectedFiles, setSelectedFiles] = useState({});

    const API_URL = "https://smart-resume-hub.onrender.com";

    useEffect(() => {
        fetchResumes();
        fetchSavedJobs();
    }, []);

    // FETCH RESUMES
    const fetchResumes = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/api/resume/my-resumes`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setResumes(data.resumes || []);

            setMessage(
                data.resumes.length === 0
                    ? "No resumes uploaded yet."
                    : ""
            );

        } catch (error) {
            setMessage(error.message);
        }
    };

    // FETCH SAVED JOBS
    const fetchSavedJobs = async () => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/api/saved-jobs`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setSavedJobs(data.savedJobs || []);

        } catch (error) {
            console.error("Saved jobs error:", error.message);
        }
    };

    // REMOVE SAVED JOB
    const removeSavedJob = async (opportunityId) => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/api/saved-jobs/${opportunityId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setSavedJobs(prev =>
                prev.filter(
                    job => job.opportunityId !== String(opportunityId)
                )
            );

            alert("Saved job removed successfully!");

        } catch (error) {
            alert(error.message);
        }
    };

    // DELETE RESUME
    const deleteResume = async (id) => {
        if (!window.confirm("Are you sure you want to delete this resume?")) {
            return;
        }

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/api/resume/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);
            fetchResumes();

        } catch (error) {
            setMessage(error.message);
        }
    };

    // UPDATE RESUME
    const updateResume = async (id) => {
        const file = selectedFiles[id];

        if (!file) {
            setMessage("Please select a new PDF first.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", file);

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/api/resume/update/${id}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            setSelectedFiles(prev => ({
                ...prev,
                [id]: null
            }));

            fetchResumes();

        } catch (error) {
            setMessage(error.message);
        }
    };

    // RESUME IMPROVEMENT SUGGESTIONS
    const getResumeSuggestions = (resume) => {
        const suggestions = [];
        const skills = resume.skills || [];
        const fileName = resume.originalName || "";

        if (skills.length < 3) {
            suggestions.push(
                "Add more relevant technical skills to your resume."
            );
        }

        if (skills.length >= 3) {
            suggestions.push(
                "Your resume has extracted skills. Keep them updated according to the roles you apply for."
            );
        }

        if (!/resume|cv/i.test(fileName)) {
            suggestions.push(
                "Use a professional resume filename, such as YourName_Resume.pdf."
            );
        }

        suggestions.push(
            "Include your education details, projects, and relevant internship or work experience."
        );

        suggestions.push(
            "Use clear headings and concise bullet points to make your resume easy to read."
        );

        suggestions.push(
            "Check your contact details and links before sharing your resume with recruiters."
        );

        suggestions.push(
            "Compare your resume skills with the requirements of the jobs you want to apply for."
        );

        return suggestions;
    };

    const totalViews = resumes.reduce(
        (total, resume) => total + (resume.views || 0), 0
    );

    const totalDownloads = resumes.reduce(
        (total, resume) => total + (resume.downloads || 0), 0
    );

    return (
        <div className="dashboard-container">

            <h2>Welcome back, {userName}! 👋</h2>

            <p>
                Manage your uploaded resumes and saved opportunities here.
            </p>

            <div style={{ marginTop: "25px", marginBottom: "25px" }}>
                <Link to="/upload" className="main-btn">
                    + Upload New Resume
                </Link>

                <br /><br />

                <Link to="/jobs" className="main-btn">
                    💼 Explore Jobs & Internships
                </Link>
            </div>

            {/* SUMMARY CARDS */}
            <div className="summary-cards">

                <div className="summary-card">
                    <span>📄</span>
                    <h3>{resumes.length}</h3>
                    <p>Total Resumes</p>
                </div>

                <div className="summary-card">
                    <span>👁️</span>
                    <h3>{totalViews}</h3>
                    <p>Total Views</p>
                </div>

                <div className="summary-card">
                    <span>⬇️</span>
                    <h3>{totalDownloads}</h3>
                    <p>Total Downloads</p>
                </div>

                <div className="summary-card">
                    <span>💼</span>
                    <h3>{savedJobs.length}</h3>
                    <p>Saved Opportunities</p>
                </div>

            </div>

            {message && <p>{message}</p>}

            {/* SAVED JOBS */}
            <div className="saved-jobs-section">

                <h2>⭐ My Saved Jobs & Internships</h2>

                {savedJobs.length === 0 ? (
                    <p>No saved opportunities yet.</p>
                ) : (
                    savedJobs.map(job => (
                        <div className="resume-card" key={job.opportunityId}>

                            <h3>{job.title}</h3>

                            <p>🏢 Company: {job.company}</p>

                            <p>💼 Type: {job.type}</p>

                            <p>
                                Saved On:{" "}
                                {job.savedAt
                                    ? new Date(job.savedAt).toLocaleDateString()
                                    : "N/A"}
                            </p>

                            <a
                                href={job.applyLink}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <button>Apply Now ↗</button>
                            </a>

                            <button
                                onClick={() =>
                                    removeSavedJob(job.opportunityId)
                                }
                            >
                                Remove Saved Job
                            </button>

                        </div>
                    ))
                )}

            </div>

            <hr />

            {/* MY RESUMES */}
            <h2>📄 My Uploaded Resumes</h2>

            {resumes.map(resume => (
                <div className="resume-card" key={resume._id}>

                    <h3>{resume.originalName}</h3>

                    <p>
                        Uploaded:{" "}
                        {new Date(resume.uploadedAt).toLocaleDateString()}
                    </p>

                    <a
                        href={resume.shareLink}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        View Resume
                    </a>

                    <br /><br />

                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(resume.shareLink);
                            alert("Resume link copied!");
                        }}
                    >
                        Copy Link
                    </button>

                    {/* RESUME ANALYTICS */}
                    <div className="resume-analytics">
                        <p>👁 Total Views: {resume.views || 0}</p>
                        <p>⬇ Total Downloads: {resume.downloads || 0}</p>
                    </div>

                    {/* EXTRACTED SKILLS */}
                    <div className="skills-section">

                        <h3>🧠 Extracted Skills</h3>

                        {resume.skills && resume.skills.length > 0 ? (
                            <div className="skills-list">
                                {resume.skills.map((skill, index) => (
                                    <span className="skill-tag" key={index}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p>No skills detected in this resume.</p>
                        )}

                    </div>

                    {/* RESUME IMPROVEMENT SUGGESTIONS */}
                    <div
                        style={{
                            marginTop: "25px",
                            padding: "20px",
                            backgroundColor: "#EAF4EC",
                            borderRadius: "12px",
                            borderLeft: "5px solid #203A3A"
                        }}
                    >

                        <h3>✨ Resume Improvement Suggestions</h3>

                        <p>
                            Here are some tips to improve your resume:
                        </p>

                        <ul>
                            {getResumeSuggestions(resume).map(
                                (suggestion, index) => (
                                    <li
                                        key={index}
                                        style={{ marginBottom: "10px" }}
                                    >
                                        {suggestion}
                                    </li>
                                )
                            )}
                        </ul>

                        <Link to="/jobs" className="main-btn">
                            Check Matching Jobs
                        </Link>

                    </div>

                    <br />

                    {/* DOWNLOAD RESUME */}
                    <a
                        href={`${API_URL}/api/resume/download/${resume._id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <button>Download Resume</button>
                    </a>

                    <br /><br />

                    {/* UPDATE RESUME */}
                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={e => {
                            setSelectedFiles(prev => ({
                                ...prev,
                                [resume._id]: e.target.files[0] || null
                            }));
                        }}
                    />

                    <button onClick={() => updateResume(resume._id)}>
                        Update Resume
                    </button>

                    {/* DELETE RESUME */}
                    <button onClick={() => deleteResume(resume._id)}>
                        Delete Resume
                    </button>

                </div>
            ))}

        </div>
    );
}

export default Dashboard;
