
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Signup() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "https://smart-resume-hub.onrender.com/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            // Save token and user details
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            setMessage("Account created successfully!");

            // Go to Upload Resume page
            navigate("/upload");

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="login-container">

            <h2>Create Your Account</h2>

            <form onSubmit={handleSignup}>

                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Create Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                />

                <button type="submit">
                    Sign Up
                </button>

            </form>

            {message && <p>{message}</p>}

            <p style={{ marginTop: "20px" }}>
                Already have an account?{" "}
                <Link to="/login">Login here</Link>
            </p>

        </div>
    );
}

export default Signup;
