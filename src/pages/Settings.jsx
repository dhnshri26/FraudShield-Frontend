
import React, { useEffect, useState, useContext } from "react";

import {
    Settings as SettingsIcon,
    UserRound,
    LockKeyhole,
    Palette,
    ShieldCheck,
    ChevronRight,
    Monitor,
    Moon,
    Sun,
    Pencil,
    Save,
    X,
    Eye,
    EyeOff,
    KeyRound,
    Search
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PageFooter from "../components/PageFooter";
import API from "../services/api";
import { ThemeContext } from "../App";

import "../styles/Dashboard.css";
import "../styles/Settings.css";

function Settings() {

    const { theme: selectedTheme, setTheme: setSelectedTheme } =
        useContext(ThemeContext);

    const [activeTab, setActiveTab] = useState("profile");

    const [profile, setProfile] = useState({
        userId: "",
        username: "",
        email: "",
        role: "",
        createdAt: ""
    });

    const [editMode, setEditMode] = useState(false);
    const [newEmail, setNewEmail] = useState("");

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Password states
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    // Fetch profile
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/users/profile");

            setProfile(response.data);
            setNewEmail(response.data.email || "");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load profile. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // Save profile
    const handleSaveProfile = async () => {

        if (!newEmail.trim()) {
            setError("Email cannot be empty.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const response = await API.put("/users/profile", {
                username: profile.username,
                email: newEmail.trim()
            });

            setProfile(prev => ({
                ...prev,
                email: response.data.email
            }));

            setNewEmail(response.data.email);
            setEditMode(false);

            setMessage("Profile updated successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // Change password
    const handleChangePassword = async (e) => {

        e.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError(
                "New password must contain at least 8 characters."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError(
                "New password and confirmation do not match."
            );
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError(
                "New password must be different from current password."
            );
            return;
        }

        try {
            setPasswordSaving(true);

            await API.post("/users/change-password", {
                currentPassword,
                newPassword
            });

            setPasswordMessage("Password changed successfully!");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (err) {
            setPasswordError(
                err.response?.data?.message ||
                "Unable to change password. Please try again."
            );
        } finally {
            setPasswordSaving(false);
        }
    };

    // Settings navigation
    const settingsMenu = [
        {
            id: "profile",
            label: "My Profile",
            icon: <UserRound size={19} />
        },
        {
            id: "security",
            label: "Security & Login",
            icon: <LockKeyhole size={19} />
        },
        {
            id: "appearance",
            label: "Appearance",
            icon: <Palette size={19} />
        }
    ];

    const clearMessages = () => {
        setMessage("");
        setError("");
        setPasswordMessage("");
        setPasswordError("");
    };

    return (

        <div className="dashboard-container">

            <Sidebar />

            <main className="main-content settings-main">

                {/* PREMIUM HEADER */}
                <header className="topbar">

                    <div className="topbar-brand">

                        <div className="topbar-brand-icon">
                            <ShieldCheck size={23} />
                        </div>

                        <div>
                            <strong>FraudShield</strong>
                            <small>SECURITY CONTROL CENTER</small>
                        </div>

                    </div>

                    <div className="search-box">
                        <Search size={17} />

                        <input
                            type="text"
                            placeholder="Search settings..."
                            onChange={(e) => {
                                const value = e.target.value.toLowerCase();

                                const match = settingsMenu.find(item =>
                                    item.label.toLowerCase().includes(value)
                                );

                                if (match && value.length > 0) {
                                    setActiveTab(match.id);
                                }
                            }}
                        />
                    </div>

                    <div className="topbar-right">

                        <div className="settings-admin">

                            <div className="settings-admin-avatar">
                                {profile.username
                                    ? profile.username.charAt(0).toUpperCase()
                                    : "A"}
                            </div>

                            <span>
                                {profile.username || "Administrator"}
                            </span>

                        </div>

                    </div>

                </header>

                {/* PAGE HEADING */}
                <section className="premium-settings-heading">

                    <div>
                        <span className="settings-eyebrow">
                            CONTROL CENTER
                        </span>

                        <h1>Account Settings</h1>

                        <p>
                            Personalize and manage your FraudShield experience.
                        </p>
                    </div>

                    <div className="settings-heading-icon">
                        <SettingsIcon size={32} />
                    </div>

                </section>

                {/* SETTINGS LAYOUT */}
                <section className="premium-settings-layout">

                    {/* LEFT NAVIGATION */}
                    <div className="settings-navigation">

                        <h3>GENERAL SETTINGS</h3>

                        {settingsMenu.map((item) => (

                            <button
                                key={item.id}
                                className={`settings-nav-item ${
                                    activeTab === item.id ? "selected" : ""
                                }`}
                                onClick={() => {
                                    setActiveTab(item.id);
                                    clearMessages();
                                }}
                            >
                                {item.icon}

                                <span>{item.label}</span>

                                <ChevronRight size={16} />

                            </button>

                        ))}

                        <div className="settings-nav-footer">

                            <ShieldCheck size={19} />

                            <div>
                                <strong>FraudShield Secure</strong>
                                <span>Security monitoring enabled</span>
                            </div>

                        </div>

                    </div>

                    {/* RIGHT CONTENT */}
                    <div className="settings-detail-panel">

                        {/* PROFILE */}
                        {activeTab === "profile" && (

                            <div>

                                <div className="settings-section-title">
                                    <h2>My Profile</h2>
                                    <p>
                                        Manage your administrator account information.
                                    </p>
                                </div>

                                {loading ? (

                                    <p className="settings-information">
                                        Loading profile...
                                    </p>

                                ) : (

                                    <>

                                        <div className="premium-profile">

                                            <div className="premium-avatar">
                                                {profile.username
                                                    ? profile.username.charAt(0).toUpperCase()
                                                    : "A"}
                                            </div>

                                            <div className="profile-header-info">

                                                <h3>
                                                    {profile.username || "Administrator"}
                                                </h3>

                                                <p>
                                                    {profile.email || "No email available"}
                                                </p>

                                                <span className="admin-role">
                                                    {profile.role || "ADMIN"}
                                                </span>

                                            </div>

                                            <div className="profile-header-status">
                                                <ShieldCheck size={15} />
                                                Active Account
                                            </div>

                                        </div>

                                        <div className="profile-details-heading">
                                            <h3>Personal Information</h3>
                                            <span>Account Details</span>
                                        </div>

                                        <div className="profile-details-grid">

                                            <div className="settings-field">
                                                <label>Username</label>

                                                <div className="settings-readonly">
                                                    {profile.username || "-"}
                                                </div>
                                            </div>

                                            <div className="settings-field">
                                                <label>Email Address</label>

                                                {editMode ? (

                                                    <input
                                                        type="email"
                                                        value={newEmail}
                                                        onChange={(e) =>
                                                            setNewEmail(e.target.value)
                                                        }
                                                        placeholder="Enter email address"
                                                        className="profile-edit-input"
                                                    />

                                                ) : (

                                                    <div className="settings-readonly">
                                                        {profile.email || "-"}
                                                    </div>

                                                )}

                                            </div>

                                            <div className="settings-field">
                                                <label>Account Role</label>

                                                <div className="settings-readonly">
                                                    {profile.role || "-"}
                                                </div>
                                            </div>

                                            <div className="settings-field">
                                                <label>User ID</label>

                                                <div className="settings-readonly">
                                                    {profile.userId || "-"}
                                                </div>
                                            </div>

                                            <div className="settings-field">
                                                <label>Account Created</label>

                                                <div className="settings-readonly">
                                                    {profile.createdAt
                                                        ? new Date(profile.createdAt).toLocaleDateString()
                                                        : "Not available"}
                                                </div>
                                            </div>

                                            <div className="settings-field">
                                                <label>Account Status</label>

                                                <div className="settings-readonly profile-active-status">
                                                    <ShieldCheck size={15} />
                                                    Active
                                                </div>
                                            </div>

                                        </div>

                                        <div className="profile-actions">

                                            {!editMode ? (

                                                <button
                                                    className="profile-action-button"
                                                    onClick={() => {
                                                        setNewEmail(profile.email || "");
                                                        setEditMode(true);
                                                        clearMessages();
                                                    }}
                                                >
                                                    <Pencil size={16} />
                                                    Edit Profile
                                                </button>

                                            ) : (

                                                <>

                                                    <button
                                                        className="profile-action-button"
                                                        onClick={handleSaveProfile}
                                                        disabled={saving}
                                                    >
                                                        <Save size={16} />

                                                        {saving
                                                            ? "Saving..."
                                                            : "Save Changes"}
                                                    </button>

                                                    <button
                                                        className="profile-cancel-button"
                                                        onClick={() => {
                                                            setEditMode(false);
                                                            setNewEmail(profile.email || "");
                                                            setError("");
                                                        }}
                                                        disabled={saving}
                                                    >
                                                        <X size={16} />
                                                        Cancel
                                                    </button>

                                                </>

                                            )}

                                        </div>

                                    </>

                                )}

                                {message && (
                                    <div className="profile-success">
                                        {message}
                                    </div>
                                )}

                                {error && (
                                    <div className="profile-error">
                                        {error}
                                    </div>
                                )}

                                <div className="settings-information">
                                    <ShieldCheck size={19} />
                                    Your profile is connected to your existing Admin account.
                                </div>

                            </div>

                        )}

                        {/* SECURITY & LOGIN - ONLY CHANGE PASSWORD */}
                        {activeTab === "security" && (

                            <div>

                                <div className="settings-section-title">
                                    <h2>Security & Login</h2>
                                    <p>
                                        Manage your account password securely.
                                    </p>
                                </div>

                                <div className="password-change-card">

                                    <div className="password-card-heading">

                                        <div className="password-card-icon">
                                            <KeyRound size={22} />
                                        </div>

                                        <div>
                                            <h3>Change Password</h3>
                                            <p>
                                                Update your Admin account password securely.
                                            </p>
                                        </div>

                                    </div>

                                    <form onSubmit={handleChangePassword}>

                                        <div className="settings-field">
                                            <label>Current Password</label>

                                            <div className="password-input-wrapper">

                                                <input
                                                    type={showCurrentPassword ? "text" : "password"}
                                                    value={currentPassword}
                                                    onChange={(e) =>
                                                        setCurrentPassword(e.target.value)
                                                    }
                                                    placeholder="Enter current password"
                                                    required
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowCurrentPassword(!showCurrentPassword)
                                                    }
                                                >
                                                    {showCurrentPassword
                                                        ? <EyeOff size={18} />
                                                        : <Eye size={18} />}
                                                </button>

                                            </div>
                                        </div>

                                        <div className="settings-field">
                                            <label>New Password</label>

                                            <div className="password-input-wrapper">

                                                <input
                                                    type={showNewPassword ? "text" : "password"}
                                                    value={newPassword}
                                                    onChange={(e) =>
                                                        setNewPassword(e.target.value)
                                                    }
                                                    placeholder="Enter new password"
                                                    required
                                                    minLength={8}
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowNewPassword(!showNewPassword)
                                                    }
                                                >
                                                    {showNewPassword
                                                        ? <EyeOff size={18} />
                                                        : <Eye size={18} />}
                                                </button>

                                            </div>

                                            <small>Minimum 8 characters.</small>
                                        </div>

                                        <div className="settings-field">
                                            <label>Confirm New Password</label>

                                            <div className="password-input-wrapper">

                                                <input
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    value={confirmPassword}
                                                    onChange={(e) =>
                                                        setConfirmPassword(e.target.value)
                                                    }
                                                    placeholder="Confirm new password"
                                                    required
                                                    minLength={8}
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword(!showConfirmPassword)
                                                    }
                                                >
                                                    {showConfirmPassword
                                                        ? <EyeOff size={18} />
                                                        : <Eye size={18} />}
                                                </button>

                                            </div>
                                        </div>

                                        {passwordMessage && (
                                            <div className="profile-success">
                                                {passwordMessage}
                                            </div>
                                        )}

                                        {passwordError && (
                                            <div className="profile-error">
                                                {passwordError}
                                            </div>
                                        )}

                                        <div className="profile-actions">

                                            <button
                                                type="submit"
                                                className="profile-action-button"
                                                disabled={passwordSaving}
                                            >
                                                <LockKeyhole size={16} />

                                                {passwordSaving
                                                    ? "Updating..."
                                                    : "Update Password"}
                                            </button>

                                        </div>

                                    </form>

                                </div>

                                <div className="settings-information">
                                    <ShieldCheck size={19} />
                                    Your new password is encrypted before it is saved.
                                </div>

                            </div>

                        )}

                        {/* APPEARANCE */}
                        {activeTab === "appearance" && (

                            <div>

                                <div className="settings-section-title">
                                    <h2>Appearance</h2>
                                    <p>
                                        Choose your preferred interface appearance.
                                    </p>
                                </div>

                                <h3 className="settings-subheading">
                                    Interface Theme
                                </h3>

                                <div className="theme-options">

                                    <button
                                        className={`theme-option ${
                                            selectedTheme === "light" ? "theme-selected" : ""
                                        }`}
                                        onClick={() => setSelectedTheme("light")}
                                    >

                                        <div className="theme-preview light-preview">
                                            <Sun size={27} />
                                            <div></div>
                                            <div></div>
                                        </div>

                                        <strong>Light Mode</strong>
                                        <span>Clean and bright interface</span>

                                    </button>

                                    <button
                                        className={`theme-option ${
                                            selectedTheme === "dark" ? "theme-selected" : ""
                                        }`}
                                        onClick={() => setSelectedTheme("dark")}
                                    >

                                        <div className="theme-preview dark-preview">
                                            <Moon size={27} />
                                            <div></div>
                                            <div></div>
                                        </div>

                                        <strong>Dark Mode</strong>
                                        <span>Dark interface</span>

                                    </button>

                                </div>

                                <div className="settings-information">
                                    <Monitor size={19} />
                                    Your theme preference is saved and shared across FraudShield pages.
                                </div>

                            </div>

                        )}

                    </div>

                </section>

                {/* COMMON FOOTER */}
                <PageFooter />

            </main>

        </div>
    );
}

export default Settings;
