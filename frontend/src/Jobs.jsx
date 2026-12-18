
import React, { useEffect, useState } from "react";

const API_URL = "https://smart-resume-hub.onrender.com";

// Normalize similar skill names
const normalizeSkill = (skill) => {
    const value = skill.toLowerCase().trim();

    const aliases = {
        "js": "javascript",
        "react.js": "react",
        "reactjs": "react",
        "node.js": "node",
        "nodejs": "node",
        "express.js": "express",
        "expressjs": "express",
        "mongo": "mongodb",
        "html5": "html",
        "css3": "css"
    };

    return aliases[value] || value;
};

function Jobs() {
    const [opportunities, setOpportunities] = useState([]);
    const [mySkills, setMySkills] = useState([]);
    const [savedIds, setSavedIds] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchOpportunities();
        fetchMySkills();
        fetchSavedJobs();
    }, []);

    // FETCH OPPORTUNITIES
    const fetchOpportunities = async () => {
        try {
            const response = await fetch(`${API_URL}/api/jobs`);
            const data = await response.json();

            if (response.ok) {
                setOpportunities(data.opportunities || []);
            } else {
                setMessage("Unable to load opportunities.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        } finally {
            setLoading(false);
        }
    };

    // FETCH RESUME SKILLS
    const fetchMySkills = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) return;

            const response = await fetch(
                `${API_URL}/api/resume/my-resumes`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                const resumes = Array.isArray(data)
                    ? data
                    : data.resumes || [];

                const skills = resumes.flatMap(
                    resume => resume.skills || []
                );

                setMySkills([...new Set(skills)]);
            }
        } catch (error) {
            console.log("Skills loading failed:", error);
        }
    };

    // FETCH SAVED JOBS
    const fetchSavedJobs = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) return;

            const response = await fetch(
                `${API_URL}/api/saved-jobs`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setSavedIds(
                    (data.savedJobs || []).map(
                        job => String(job.opportunityId)
                    )
                );
            }
        } catch (error) {
            console.log("Saved jobs loading failed:", error);
        }
    };

    // SAVE JOB
    const handleSaveJob = async (item) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login to save jobs.");
            return;
        }

        if (savedIds.includes(String(item.id))) {
            setMessage("This opportunity is already saved.");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/api/saved-jobs/save`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        opportunityId: String(item.id),
                        title: item.title,
                        company: item.company,
                        type: item.type,
                        applyLink: item.applyLink
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setSavedIds(prev => [...new Set([...prev, String(item.id)])]);
                setMessage("Opportunity saved successfully!");
            } else {
                setMessage(data.message || "Unable to save opportunity.");
            }
        } catch (error) {
            setMessage("Server connection failed.");
        }
    };

    // FIND MATCHED SKILLS
    const getMatchedSkills = (requiredSkills = []) => {
        return requiredSkills.filter(skill =>
            mySkills.some(
                mySkill =>
                    normalizeSkill(mySkill) === normalizeSkill(skill)
            )
        );
    };

    // FIND MISSING SKILLS
    const getMissingSkills = (requiredSkills = []) => {
        return requiredSkills.filter(skill =>
            !mySkills.some(
                mySkill =>
                    normalizeSkill(mySkill) === normalizeSkill(skill)
            )
        );
    };

    // CALCULATE MATCH PERCENTAGE
    const getMatchPercentage = (item) => {
        if (!item.skills || item.skills.length === 0) {
            return 0;
        }

        const matchedSkills = getMatchedSkills(item.skills);

        return Math.round(
            (matchedSkills.length / item.skills.length) * 100
        );
    };

    // MATCH LABEL
    const getMatchLabel = (percentage) => {
        if (percentage >= 75) return "Excellent Match";
        if (percentage >= 50) return "Good Match";
        if (percentage >= 25) return "Partial Match";
        return "Low Match";
    };

    // SORT BY MATCH PERCENTAGE
    const sortedOpportunities = [...opportunities].sort(
        (a, b) => getMatchPercentage(b) - getMatchPercentage(a)
    );

    // RECOMMENDED JOBS
    const recommendedJobs = sortedOpportunities.filter(
        item => getMatchPercentage(item) >= 50
    );

    // APPLY FILTER
    const filteredOpportunities = sortedOpportunities.filter(
        item => filter === "All" || item.type === filter
    );

    const filteredRecommendedJobs = recommendedJobs.filter(
        item => filter === "All" || item.type === filter
    );

    // JOB CARD
    const renderJobCard = (item, isRecommended = false) => {
        const matchedSkills = getMatchedSkills(item.skills);
        const missingSkills = getMissingSkills(item.skills);
        const matchPercentage = getMatchPercentage(item);
        const isSaved = savedIds.includes(String(item.id));

        return (
            <div key={item.id} style={styles.card}>

                {isRecommended && (
                    <span style={styles.recommendedBadge}>
                        ⭐ Recommended for You
                    </span>
                )}

                <h2>{item.title}</h2>

                <p><strong>Company:</strong> {item.company}</p>
                <p><strong>Type:</strong> {item.type}</p>
                <p><strong>Location:</strong> {item.location}</p>
                <p><strong>Duration:</strong> {item.duration}</p>

                <p><strong>Required Skills:</strong></p>

                <div style={styles.skills}>
                    {(item.skills || []).map(skill => (
                        <span key={skill} style={styles.skill}>
                            {skill}
                        </span>
                    ))}
                </div>

                <div style={styles.skillSection}>
                    <strong>✅ Matched Skills:</strong>

                    {matchedSkills.length > 0 ? (
                        <div style={styles.skills}>
                            {matchedSkills.map(skill => (
                                <span key={skill} style={styles.matchedSkill}>
                                    {skill}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p>No matching skills found.</p>
                    )}
                </div>

                <div style={styles.skillSection}>
                    <strong>📚 Skills to Learn:</strong>

                    {missingSkills.length > 0 ? (
                        <div style={styles.skills}>
                            {missingSkills.map(skill => (
                                <span key={skill} style={styles.missingSkill}>
                                    {skill}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p>🎉 You have all the required skills!</p>
                    )}
                </div>

                <div style={styles.matchBox}>
                    <strong>
                        Skill Match: {matchPercentage}%
                    </strong>

                    <p style={styles.matchLabel}>
                        {getMatchLabel(matchPercentage)}
                    </p>

                    <div style={styles.progressBackground}>
                        <div
                            style={{
                                ...styles.progressBar,
                                width: `${matchPercentage}%`
                            }}
                        />
                    </div>
                </div>

                <button
                    onClick={() => handleSaveJob(item)}
                    disabled={isSaved}
                    style={{
                        ...styles.saveButton,
                        backgroundColor: isSaved ? "#888" : "#A4D0B8"
                    }}
                >
                    {isSaved ? "✓ Saved Job" : "☆ Save Job"}
                </button>

                <a
                    href={item.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.applyButton}
                >
                    Apply Now ↗
                </a>

            </div>
        );
    };

    if (loading) {
        return (
            <h2 style={{ textAlign: "center" }}>
                Loading Opportunities...
            </h2>
        );
    }

    return (
        <div style={styles.container}>

            <h1 style={styles.heading}>
                Jobs & Internship Opportunities
            </h1>

            <p style={styles.subtitle}>
                Find opportunities matching your resume skills.
            </p>

            <div style={styles.filters}>
                {["All", "Job", "Internship"].map(type => (
                    <button
                        key={type}
                        onClick={() => setFilter(type)}
                        style={{
                            ...styles.filterButton,
                            backgroundColor:
                                filter === type ? "#203A3A" : "#A4D0B8",
                            color: filter === type ? "white" : "#203A3A"
                        }}
                    >
                        {type === "All" ? "All Opportunities" : type}
                    </button>
                ))}
            </div>

            {message && (
                <p style={styles.message}>
                    {message}
                </p>
            )}

            <h2 style={styles.sectionHeading}>
                ⭐ Recommended for You
            </h2>

            <p style={styles.subtitle}>
                Opportunities with 50% or more matching resume skills.
            </p>

            {mySkills.length === 0 && (
                <div style={styles.infoBox}>
                    Upload a resume with skills to get personalized job recommendations.
                </div>
            )}

            {filteredRecommendedJobs.length === 0 && mySkills.length > 0 && (
                <div style={styles.infoBox}>
                    No 50%+ matching opportunities found. Explore all opportunities below.
                </div>
            )}

            <div style={styles.grid}>
                {filteredRecommendedJobs.map(item =>
                    renderJobCard(item, true)
                )}
            </div>

            <h2 style={styles.sectionHeading}>
                💼 All Opportunities
            </h2>

            {filteredOpportunities.length === 0 && (
                <p>No opportunities found.</p>
            )}

            <div style={styles.grid}>
                {filteredOpportunities.map(item =>
                    renderJobCard(item)
                )}
            </div>

        </div>
    );
}

const styles = {
    container: {
        padding: "30px",
        backgroundColor: "#DCE9DF",
        minHeight: "100vh"
    },

    heading: {
        textAlign: "center",
        color: "#203A3A"
    },

    sectionHeading: {
        color: "#203A3A",
        marginTop: "35px"
    },

    subtitle: {
        textAlign: "center",
        marginBottom: "25px"
    },

    message: {
        textAlign: "center",
        color: "#203A3A",
        fontWeight: "bold"
    },

    infoBox: {
        backgroundColor: "#A4D0B8",
        padding: "15px",
        borderRadius: "10px",
        marginBottom: "20px"
    },

    filters: {
        display: "flex",
        justifyContent: "center",
        gap: "12px",
        marginBottom: "30px",
        flexWrap: "wrap"
    },

    filterButton: {
        padding: "10px 20px",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold"
    },

    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "20px"
    },

    card: {
        backgroundColor: "white",
        padding: "22px",
        borderRadius: "12px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
    },

    recommendedBadge: {
        display: "inline-block",
        backgroundColor: "#A4D0B8",
        color: "#203A3A",
        padding: "7px 12px",
        borderRadius: "20px",
        fontWeight: "bold",
        fontSize: "13px"
    },

    skills: {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
        marginTop: "8px"
    },

    skill: {
        backgroundColor: "#A4D0B8",
        padding: "5px 10px",
        borderRadius: "15px",
        fontSize: "13px"
    },

    matchedSkill: {
        backgroundColor: "#A4D0B8",
        padding: "5px 10px",
        borderRadius: "15px",
        fontSize: "13px"
    },

    missingSkill: {
        backgroundColor: "#F5C6A5",
        padding: "5px 10px",
        borderRadius: "15px",
        fontSize: "13px"
    },

    skillSection: {
        marginTop: "15px"
    },

    matchBox: {
        marginTop: "15px",
        color: "#203A3A"
    },

    matchLabel: {
        fontWeight: "bold",
        margin: "5px 0"
    },

    progressBackground: {
        height: "10px",
        backgroundColor: "#ddd",
        borderRadius: "10px",
        marginTop: "8px",
        overflow: "hidden"
    },

    progressBar: {
        height: "100%",
        backgroundColor: "#203A3A",
        borderRadius: "10px",
        transition: "width 0.4s"
    },

    saveButton: {
        display: "block",
        marginTop: "15px",
        padding: "10px 18px",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold"
    },

    applyButton: {
        display: "inline-block",
        marginTop: "15px",
        marginLeft: "10px",
        backgroundColor: "#203A3A",
        color: "white",
        padding: "10px 18px",
        borderRadius: "8px",
        textDecoration: "none"
    }
};

export default Jobs;
