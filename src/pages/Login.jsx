
import React, { useState } from "react";
import { ShieldCheck, Lock, User, Eye, EyeOff } from "lucide-react";
import API from "../services/api";
import "../styles/Login.css";

function Login() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!username.trim() || !password) {
            setError("Please enter username and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/auth/login", {
                username: username.trim(),
                password: password
            });

            localStorage.setItem("token", response.data.token);

            alert(response.data.message || "Login successful!");

            window.location.href = "/dashboard";

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-card">

                <div className="login-logo">
                    <ShieldCheck size={35} />
                </div>

                <h1>FraudShield</h1>
                <p className="login-subtitle">
                    Financial Transaction Monitoring System
                </p>

                <div className="login-heading">
                    <h2>Welcome Back</h2>
                    <p>Sign in to access your dashboard</p>
                </div>

                <form onSubmit={handleLogin}>

                    <label>Username</label>

                    <div className="login-input">
                        <User size={18} />
                        <input
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <label>Password</label>

                    <div className="login-input">
                        <Lock size={18} />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <p className="login-footer">
                    Protected by FraudShield Security
                </p>

            </div>

        </div>
    );
}

export default Login;
