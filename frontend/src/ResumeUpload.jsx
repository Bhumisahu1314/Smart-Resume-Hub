import React, { useState } from "react";
import "./ResumeUpload.css";

function ResumeUpload() {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");
    const [shareLink, setShareLink] = useState("");
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(false);

    const API_URL = "https://smart-resume-hub.onrender.com";

    const handleUpload = async () => {
        if (!file) {
            setMessage("Please select a PDF resume first!");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login before uploading your resume.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", file);

        try {
            setLoading(true);
            setMessage("");
            setShareLink("");
            setSkills([]);

            const response = await fetch(
                `${API_URL}/api/resume/upload`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Upload failed");
            }

            setMessage(data.message);
            setShareLink(data.shareLink);
            setSkills(data.skills || []);
            setFile(null);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="upload-container">

            <h2>Upload Your Resume</h2>

            <p className="upload-description">
                Upload your resume once and make sharing easier.
            </p>

            <div className="upload-box">

                <div className="upload-icon">📄</div>

                <h3>Select Your Resume</h3>

                <p>PDF format only (Maximum 5 MB)</p>

                <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                        setFile(e.target.files[0] || null);
                        setMessage("");
                        setShareLink("");
                        setSkills([]);
                    }}
                />

                {file && (
                    <p className="selected-file">
                        Selected: {file.name}
                    </p>
                )}

                <button
                    className="upload-button"
                    onClick={handleUpload}
                    disabled={loading}
                >
                    {loading ? "Uploading..." : "Upload Resume"}
                </button>

                {message && (
                    <p className="upload-message">{message}</p>
                )}

                {skills.length > 0 && (
                    <div className="skills-section">
                        <h3>🧠 Extracted Skills</h3>

                        <div className="skills-list">
                            {skills.map((skill, index) => (
                                <span className="skill-tag" key={index}>
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {shareLink && (
                    <div className="share-link">

                        <h3>Your Resume Shareable Link</h3>

                        <a
                            href={shareLink}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {shareLink}
                        </a>

                        <button
                            className="upload-button"
                            onClick={() => {
                                navigator.clipboard.writeText(shareLink);
                                alert("Resume link copied!");
                            }}
                        >
                            Copy Link
                        </button>

                    </div>
                )}

            </div>
        </div>
    );
}

export default ResumeUpload;