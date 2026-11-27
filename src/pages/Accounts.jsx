
import React, { useEffect, useState } from "react";

import {
    Search,
    RefreshCw,
    Wallet,
    CreditCard,
    Plus,
    Eye,
    Pencil,
    Trash2,
    X,
    ShieldAlert
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PageFooter from "../components/PageFooter";
import API from "../services/api";

import "../styles/Dashboard.css";
import "../styles/Customers.css";
import "../styles/Accounts.css";

function Accounts() {

    const [accounts, setAccounts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [viewAccount, setViewAccount] = useState(null);

    const [formData, setFormData] = useState({
        accountNumber: "",
        accountType: "SAVINGS",
        balance: "",
        status: "ACTIVE",
        customerId: ""
    });

    const fetchAccounts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/accounts");
            const data = response.data;

            setAccounts(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.content)
                        ? data.content
                        : []
            );

        } catch (err) {
            console.error("Accounts API Error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load accounts."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await API.get("/customers");
            const data = response.data;

            setCustomers(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.content)
                        ? data.content
                        : []
            );
        } catch (err) {
            console.error("Customers API Error:", err);
            setError("Unable to load customers for account creation.");
        }
    };

    useEffect(() => {
        fetchAccounts();
        fetchCustomers();
    }, []);

    const activeCount = accounts.filter(
        account => account.status?.toUpperCase() === "ACTIVE"
    ).length;

    const inactiveCount = accounts.length - activeCount;

    const totalBalance = accounts.reduce(
        (total, account) => total + Number(account.balance || 0),
        0
    );

    const filteredAccounts = accounts.filter((account) => {
        const customerName = account.customer?.fullName || "";

        const matchesSearch = [
            account.accountId,
            account.accountNumber,
            account.accountType,
            account.status,
            customerName,
            account.customer?.email
        ].some(value =>
            String(value ?? "")
                .toLowerCase()
                .includes(search.toLowerCase())
        );

        const matchesStatus =
            statusFilter === "ALL" ||
            account.status?.toUpperCase() === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const resetForm = () => {
        setFormData({
            accountNumber: "",
            accountType: "SAVINGS",
            balance: "",
            status: "ACTIVE",
            customerId: ""
        });
        setEditingId(null);
    };

    const openAddForm = () => {
        resetForm();
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (account) => {
        setEditingId(account.accountId);

        setFormData({
            accountNumber: account.accountNumber || "",
            accountType: account.accountType || "SAVINGS",
            balance: account.balance ?? "",
            status: account.status || "ACTIVE",
            customerId: account.customer?.customerId || ""
        });

        setViewAccount(null);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!editingId && !formData.customerId) {
            setError("Please select a customer.");
            return;
        }

        if (Number(formData.balance) < 0) {
            setError("Balance cannot be negative.");
            return;
        }

        const payload = {
            accountNumber: formData.accountNumber.trim(),
            accountType: formData.accountType,
            balance: Number(formData.balance),
            status: formData.status
        };

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await API.put(`/accounts/${editingId}`, payload);
                setSuccess("Account updated successfully!");
            } else {
                payload.customer = {
                    customerId: Number(formData.customerId)
                };

                await API.post("/accounts", payload);
                setSuccess("Account created successfully!");
            }

            setShowForm(false);
            resetForm();

            await fetchAccounts();

        } catch (err) {
            console.error("Account Save Error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save account. Please check the details."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleView = async (account) => {
        try {
            setError("");

            const response = await API.get(
                `/accounts/${account.accountId}`
            );

            setViewAccount(response.data);

        } catch (err) {
            console.error("Account Details Error:", err);
            setError("Unable to load account details.");
        }
    };

    const handleDelete = async (account) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete account ${account.accountNumber}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/accounts/${account.accountId}`);

            setSuccess("Account deleted successfully!");
            await fetchAccounts();

        } catch (err) {
            console.error("Account Delete Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete account. It may be linked to other records."
            );
        }
    };

    const formatCurrency = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    return (
        <div className="dashboard-container">

            <Sidebar />

            <main className="main-content">

                {/* PREMIUM HEADER */}
                <header className="topbar">

                    <div className="topbar-brand">

                        <div className="topbar-brand-icon">
                            <ShieldAlert size={21} />
                        </div>

                        <div>
                            <strong>FraudShield</strong>
                            <small>SECURITY CONTROL CENTER</small>
                        </div>

                    </div>

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search accounts..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="topbar-right">
                        <div className="notification">
                            <span></span>
                        </div>

                        <div className="admin-profile">
                            <div className="admin-avatar">A</div>
                            <div>
                                <strong>Administrator</strong>
                                <small>System Admin</small>
                            </div>
                        </div>
                    </div>

                </header>

                {/* PAGE HEADING */}
                <section className="page-heading">
                    <div>
                        <h1>Account Management</h1>
                        <p>Manage registered bank accounts and balances.</p>
                    </div>

                    <div className="accounts-page-actions">
                        <button
                            className="customer-refresh"
                            onClick={fetchAccounts}
                            disabled={loading}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            className="account-add-btn"
                            onClick={openAddForm}
                        >
                            <Plus size={17} />
                            Add Account
                        </button>
                    </div>
                </section>

                {/* SUMMARY CARDS */}
                <section className="customer-summary accounts-summary">

                    <div className="customer-summary-card">
                        <Wallet size={28} color="#2563eb" />
                        <div>
                            <span>Total Accounts</span>
                            <h2>{loading ? "..." : accounts.length}</h2>
                        </div>
                    </div>

                    <div className="customer-summary-card">
                        <CreditCard size={28} color="#16a34a" />
                        <div>
                            <span>Active Accounts</span>
                            <h2>{loading ? "..." : activeCount}</h2>
                        </div>
                    </div>

                    <div className="customer-summary-card">
                        <CreditCard size={28} color="#dc2626" />
                        <div>
                            <span>Inactive Accounts</span>
                            <h2>{loading ? "..." : inactiveCount}</h2>
                        </div>
                    </div>

                    <div className="customer-summary-card">
                        <Wallet size={28} color="#9333ea" />
                        <div>
                            <span>Total Balance</span>
                            <h2 className="account-balance-total">
                                {loading ? "..." : formatCurrency(totalBalance)}
                            </h2>
                        </div>
                    </div>

                </section>

                {success && (
                    <p className="customer-success">{success}</p>
                )}

                {error && (
                    <p className="customer-error">{error}</p>
                )}

                {/* ACCOUNTS TABLE */}
                <section className="customers-panel accounts-panel">

                    <div className="accounts-toolbar">
                        <div>
                            <h3>All Accounts</h3>
                            <p>
                                Showing {filteredAccounts.length} of {accounts.length} accounts
                            </p>
                        </div>

                        <div className="accounts-toolbar-controls">

                            <div className="accounts-search">
                                <Search size={17} />

                                <input
                                    type="text"
                                    placeholder="Search accounts..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <select
                                className="account-status-filter"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="BLOCKED">Blocked</option>
                            </select>

                        </div>
                    </div>

                    <div className="customers-table-wrapper">

                        <table className="customers-table accounts-table">

                            <thead>
                                <tr>
                                    <th>Account ID</th>
                                    <th>Account Number</th>
                                    <th>Customer</th>
                                    <th>Account Type</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="customer-message">
                                            Loading accounts...
                                        </td>
                                    </tr>
                                ) : filteredAccounts.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="customer-empty">
                                            No accounts found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredAccounts.map(account => (

                                        <tr key={account.accountId}>

                                            <td>#{account.accountId}</td>

                                            <td>
                                                <strong>{account.accountNumber || "—"}</strong>
                                            </td>

                                            <td>
                                                {account.customer?.fullName || "—"}
                                            </td>

                                            <td>{account.accountType || "—"}</td>

                                            <td>
                                                <strong>
                                                    {formatCurrency(account.balance)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className={`account-status ${account.status?.toLowerCase() || "unknown"}`}>
                                                    {account.status || "UNKNOWN"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="customer-row-actions">

                                                    <button
                                                        title="View Account"
                                                        onClick={() => handleView(account)}
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    <button
                                                        title="Edit Account"
                                                        onClick={() => openEditForm(account)}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        title="Delete Account"
                                                        onClick={() => handleDelete(account)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))
                                )}

                            </tbody>

                        </table>

                    </div>

                </section>

                {/* ADD / EDIT ACCOUNT MODAL */}
                {showForm && (

                    <div className="customer-modal-overlay">

                        <div className="customer-modal">

                            <div className="customer-modal-header">
                                <div>
                                    <h2>{editingId ? "Edit Account" : "Add New Account"}</h2>
                                    <p>
                                        {editingId
                                            ? "Update account information."
                                            : "Enter the new bank account details."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="customer-modal-close"
                                    onClick={() => setShowForm(false)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>

                                <label>Account Number</label>
                                <input
                                    name="accountNumber"
                                    value={formData.accountNumber}
                                    onChange={handleInputChange}
                                    placeholder="Enter account number"
                                    required
                                    disabled={Boolean(editingId)}
                                />

                                <label>Account Type</label>
                                <select
                                    name="accountType"
                                    value={formData.accountType}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="SAVINGS">Savings</option>
                                    <option value="CURRENT">Current</option>
                                    <option value="SALARY">Salary</option>
                                </select>

                                <label>Balance (₹)</label>
                                <input
                                    type="number"
                                    name="balance"
                                    value={formData.balance}
                                    onChange={handleInputChange}
                                    placeholder="Enter opening balance"
                                    min="0"
                                    step="0.01"
                                    required
                                />

                                <label>Account Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                    <option value="BLOCKED">Blocked</option>
                                </select>

                                {!editingId && (
                                    <>
                                        <label>Select Customer</label>
                                        <select
                                            name="customerId"
                                            value={formData.customerId}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">Choose customer</option>

                                            {customers.map(customer => (
                                                <option
                                                    key={customer.customerId}
                                                    value={customer.customerId}
                                                >
                                                    {customer.fullName} (#{customer.customerId})
                                                </option>
                                            ))}
                                        </select>
                                    </>
                                )}

                                <div className="customer-modal-actions">

                                    <button
                                        type="button"
                                        className="customer-cancel-btn"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="customer-save-btn"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editingId
                                                ? "Update Account"
                                                : "Save Account"}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

                {/* VIEW ACCOUNT MODAL */}
                {viewAccount && (

                    <div className="customer-modal-overlay">

                        <div className="customer-modal">

                            <div className="customer-modal-header">
                                <div>
                                    <h2>Account Details</h2>
                                    <p>Complete bank account information</p>
                                </div>

                                <button
                                    className="customer-modal-close"
                                    onClick={() => setViewAccount(null)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="account-detail-list">

                                <div>
                                    <small>Account ID</small>
                                    <strong>#{viewAccount.accountId}</strong>
                                </div>

                                <div>
                                    <small>Account Number</small>
                                    <strong>{viewAccount.accountNumber || "—"}</strong>
                                </div>

                                <div>
                                    <small>Customer</small>
                                    <strong>{viewAccount.customer?.fullName || "—"}</strong>
                                </div>

                                <div>
                                    <small>Account Type</small>
                                    <strong>{viewAccount.accountType || "—"}</strong>
                                </div>

                                <div>
                                    <small>Balance</small>
                                    <strong>{formatCurrency(viewAccount.balance)}</strong>
                                </div>

                                <div>
                                    <small>Status</small>
                                    <strong>{viewAccount.status || "UNKNOWN"}</strong>
                                </div>

                                <div>
                                    <small>Created At</small>
                                    <strong>
                                        {viewAccount.createdAt
                                            ? new Date(viewAccount.createdAt).toLocaleString("en-IN")
                                            : "—"}
                                    </strong>
                                </div>

                            </div>

                            <div className="customer-modal-actions">

                                <button
                                    className="customer-cancel-btn"
                                    onClick={() => setViewAccount(null)}
                                >
                                    Close
                                </button>

                                <button
                                    className="customer-save-btn"
                                    onClick={() => openEditForm(viewAccount)}
                                >
                                    <Pencil size={16} />
                                    Edit Account
                                </button>

                            </div>

                        </div>

                    </div>

                )}

                {/* COMMON FOOTER */}
                <PageFooter />

            </main>

        </div>
    );
}

export default Accounts;
