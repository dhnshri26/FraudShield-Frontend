
import React, { useEffect, useState } from "react";

import {
    Search,
    Bell,
    RefreshCw,
    Plus,
    Eye,
    Pencil,
    Trash2,
    X,
    Users,
    Mail,
    Phone,
    MapPin,
    ShieldAlert
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PageFooter from "../components/PageFooter";
import API from "../services/api";

import "../styles/Dashboard.css";
import "../styles/Customers.css";

function Customers() {

    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [viewCustomer, setViewCustomer] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: ""
    });

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/customers");

            setCustomers(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.content || []
            );

        } catch (err) {
            console.error("Customers API Error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load customers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const filteredCustomers = customers.filter((customer) =>
        [
            customer.customerId,
            customer.fullName,
            customer.email,
            customer.phone,
            customer.address
        ].some((value) =>
            String(value ?? "")
                .toLowerCase()
                .includes(search.toLowerCase())
        )
    );

    const openAddForm = () => {
        setEditingId(null);
        setFormData({
            fullName: "",
            email: "",
            phone: "",
            address: ""
        });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (customer) => {
        setEditingId(customer.customerId);
        setFormData({
            fullName: customer.fullName || "",
            email: customer.email || "",
            phone: customer.phone || "",
            address: customer.address || ""
        });
        setError("");
        setSuccess("");
        setViewCustomer(null);
        setShowForm(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await API.put(`/customers/${editingId}`, formData);
                setSuccess("Customer updated successfully!");
            } else {
                await API.post("/customers", formData);
                setSuccess("Customer added successfully!");
            }

            setShowForm(false);
            setEditingId(null);

            await fetchCustomers();

        } catch (err) {
            console.error("Customer Save Error:", err);
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save customer. Please check the details."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (customer) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer.fullName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/customers/${customer.customerId}`);

            setSuccess("Customer deleted successfully!");
            await fetchCustomers();

        } catch (err) {
            console.error("Customer Delete Error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to delete customer."
            );
        }
    };

    const handleView = async (customer) => {
        try {
            const response = await API.get(
                `/customers/${customer.customerId}`
            );
            setViewCustomer(response.data);
            setError("");
        } catch (err) {
            console.error("Customer Details Error:", err);
            setError("Unable to load customer details.");
        }
    };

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
                            placeholder="Search customers..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="topbar-right">
                        <div className="notification">
                            <Bell size={20} />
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
                        <h1>Customers</h1>
                        <p>
                            Manage and monitor registered customers.
                        </p>
                    </div>

                    <div className="customer-actions">

                        <button
                            className="customer-refresh"
                            onClick={fetchCustomers}
                            disabled={loading}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                        <button
                            className="customer-add-btn"
                            onClick={openAddForm}
                        >
                            <Plus size={17} />
                            Add Customer
                        </button>

                    </div>

                </section>

                {/* SUMMARY */}
                <section className="customer-summary">

                    <div className="customer-summary-card">
                        <span>Total Customers</span>
                        <h2>{loading ? "..." : customers.length}</h2>
                    </div>

                    <div className="customer-summary-card">
                        <span>Matching Customers</span>
                        <h2>{loading ? "..." : filteredCustomers.length}</h2>
                    </div>

                </section>

                {success && (
                    <p className="customer-success">{success}</p>
                )}

                {error && (
                    <p className="customer-error">{error}</p>
                )}

                {/* CUSTOMER TABLE */}
                <section className="panel customers-panel">

                    <div className="panel-heading">
                        <div>
                            <h3>Customer Directory</h3>
                            <p>Registered customer information</p>
                        </div>
                    </div>

                    {loading && (
                        <p className="customer-message">
                            Loading customers...
                        </p>
                    )}

                    {!loading && (

                        <div className="customers-table-wrapper">

                            <table className="customers-table">

                                <thead>
                                    <tr>
                                        <th>Customer ID</th>
                                        <th>Customer Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Address</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredCustomers.map((customer) => (

                                        <tr key={customer.customerId}>

                                            <td>#{customer.customerId}</td>

                                            <td>
                                                <strong>
                                                    {customer.fullName || "—"}
                                                </strong>
                                            </td>

                                            <td>{customer.email || "—"}</td>

                                            <td>{customer.phone || "—"}</td>

                                            <td>{customer.address || "—"}</td>

                                            <td>
                                                <div className="customer-row-actions">

                                                    <button
                                                        title="View Customer"
                                                        onClick={() => handleView(customer)}
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    <button
                                                        title="Edit Customer"
                                                        onClick={() => openEditForm(customer)}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        title="Delete Customer"
                                                        onClick={() => handleDelete(customer)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                    {filteredCustomers.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="customer-empty">
                                                No customers found.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

                {/* ADD / EDIT CUSTOMER MODAL */}
                {showForm && (

                    <div className="customer-modal-overlay">

                        <div className="customer-modal">

                            <div className="customer-modal-header">
                                <div>
                                    <h2>
                                        {editingId ? "Edit Customer" : "Add Customer"}
                                    </h2>
                                    <p>Enter customer information below.</p>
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

                                <label>Full Name</label>
                                <input
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    placeholder="Enter full name"
                                    required
                                />

                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter email address"
                                    required
                                />

                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Enter phone number"
                                />

                                <label>Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Enter address"
                                    rows="3"
                                />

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
                                                ? "Update Customer"
                                                : "Save Customer"}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

                {/* VIEW CUSTOMER MODAL */}
                {viewCustomer && (

                    <div className="customer-modal-overlay">

                        <div className="customer-modal">

                            <div className="customer-modal-header">
                                <div>
                                    <h2>Customer Details</h2>
                                    <p>Complete customer information</p>
                                </div>

                                <button
                                    className="customer-modal-close"
                                    onClick={() => setViewCustomer(null)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="customer-detail-item">
                                <Users size={18} />
                                <div>
                                    <small>Customer Name</small>
                                    <strong>{viewCustomer.fullName || "—"}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-item">
                                <Mail size={18} />
                                <div>
                                    <small>Email</small>
                                    <strong>{viewCustomer.email || "—"}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-item">
                                <Phone size={18} />
                                <div>
                                    <small>Phone</small>
                                    <strong>{viewCustomer.phone || "—"}</strong>
                                </div>
                            </div>

                            <div className="customer-detail-item">
                                <MapPin size={18} />
                                <div>
                                    <small>Address</small>
                                    <strong>{viewCustomer.address || "—"}</strong>
                                </div>
                            </div>

                            <div className="customer-modal-actions">

                                <button
                                    className="customer-cancel-btn"
                                    onClick={() => setViewCustomer(null)}
                                >
                                    Close
                                </button>

                                <button
                                    className="customer-save-btn"
                                    onClick={() => openEditForm(viewCustomer)}
                                >
                                    <Pencil size={16} />
                                    Edit Customer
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

export default Customers;
