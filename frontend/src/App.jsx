
import './App.css'

import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom'

import ResumeUpload from './ResumeUpload'
import Login from './Login'
import Signup from './Signup'
import Dashboard from './Dashboard'
import Jobs from './Jobs'

function Home() {
    return (
        <>
            <section className="hero">
                <p className="tagline">
                    YOUR CAREER, ONE LINK AWAY
                </p>

                <h1>
                    Your Resume.<br />
                    One Link. <span>Everywhere.</span>
                </h1>

                <p className="description">
                    Upload your resume once and share it with every company.
                    Update anytime, share everywhere.
                </p>

                <Link to="/signup">
                    <button className="main-btn">
                        Get Started →
                    </button>
                </Link>
            </section>

            <section className="features">
                <h2>Everything You Need</h2>

                <div className="feature-list">
                    <div className="feature-card">
                        <h3>📤 Easy Upload</h3>
                        <p>Upload your resume in PDF format.</p>
                    </div>

                    <div className="feature-card">
                        <h3>🔗 One Permanent Link</h3>
                        <p>Share your resume with any company.</p>
                    </div>

                    <div className="feature-card">
                        <h3>🔄 Easy Updates</h3>
                        <p>Update your resume without changing its link.</p>
                    </div>

                    <div className="feature-card">
                        <h3>💼 Job Opportunities</h3>
                        <p>Explore jobs and internships matching your skills.</p>
                    </div>
                </div>
            </section>
        </>
    )
}

function App() {

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        alert("Logged out successfully!")
        window.location.href = "/login"
    }

    return (
        <BrowserRouter>
            <div className="app">

                <nav className="navbar">

                    <h2>
                        <Link to="/">
                            Smart<span>Resume</span>Hub
                        </Link>
                    </h2>

                    <div>
                        <NavLink to="/" end>Home</NavLink>

                        <NavLink to="/signup">Signup</NavLink>

                        <NavLink to="/login">Login</NavLink>

                        <NavLink to="/upload">Upload Resume</NavLink>

                        <NavLink to="/dashboard">My Dashboard</NavLink>

                        <NavLink to="/jobs">Jobs & Internships</NavLink>

                        <button onClick={handleLogout}>
                            Logout
                        </button>
                    </div>

                </nav>

                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/upload" element={<ResumeUpload />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/jobs" element={<Jobs />} />
                </Routes>

                <footer>
                    © 2026 Smart Resume Hub. All rights reserved.
                </footer>

            </div>
        </BrowserRouter>
    )
}

export default App
