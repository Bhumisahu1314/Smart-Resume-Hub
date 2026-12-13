
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userName = user.name || "User";

    const [resumes, setResumes] = useState([]);
    const [message, setMessage] = useState("Loading...");
    const [selectedFiles, setSelectedFiles] = useState({});

    const API_URL = "https://smart-resume-hub.onrender.com";

    useEffect(() => {
        fetchResumes();
    }, []);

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

            setResumes(data.resumes);

            setMessage(
                data.resumes.length === 0
                    ? "No resumes uploaded yet."
                    : ""
            );

        } catch (error) {
            setMessage(error.message);
        }
    };

    // Total Analytics
    const totalViews = resumes.reduce(
        (total, resume) => total + (resume.views || 0), 0
    );

    const totalDownloads = resumes.reduce(
        (total, resume) => total + (resume.downloads || 0), 0
    );

    // Delete Resume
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

    // Update Resume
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

            setSelectedFiles((prev) => ({
                ...prev,
                [id]: null
            }));

            fetchResumes();

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="dashboard-container">

            {/* WELCOME MESSAGE */}
            <h2>Welcome back, {userName}! 👋</h2>

            <p>Manage your uploaded resumes here.</p>

            {/* UPLOAD NEW RESUME BUTTON */}
            <div style={{ marginTop: "25px", marginBottom: "25px" }}>
                <Link to="/upload" className="main-btn">
                    + Upload New Resume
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

            </div>

            {message && <p>{message}</p>}

            {/* RESUME LIST */}
            {resumes.map((resume) => (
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

                    <div className="resume-analytics">

                        <p>👁 Total Views: {resume.views || 0}</p>

                        <p>⬇ Total Downloads: {resume.downloads || 0}</p>

                    </div>

                    <a
                        href={`${API_URL}/api/resume/download/${resume._id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <button>Download Resume</button>
                    </a>

                    <br /><br />

                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => {
                            setSelectedFiles((prev) => ({
                                ...prev,
                                [resume._id]: e.target.files[0] || null
                            }));
                        }}
                    />

                    <button onClick={() => updateResume(resume._id)}>
                        Update Resume
                    </button>

                    <button onClick={() => deleteResume(resume._id)}>
                        Delete Resume
                    </button>

                </div>
            ))}

        </div>
    );
}

export default Dashboard;
