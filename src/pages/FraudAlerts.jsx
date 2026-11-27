
import React, { useEffect, useState } from "react";

import {
    Search,
    Bell,
    RefreshCw,
    ShieldAlert,
    AlertTriangle,
    Clock,
    ShieldCheck,
    Download
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PageFooter from "../components/PageFooter";
import API from "../services/api";

import "../styles/Dashboard.css";
import "../styles/FraudAlerts.css";

function FraudAlerts() {

    const [alerts, setAlerts] = useState([]);
    const [lowRiskCount, setLowRiskCount] = useState(0);

    const [search, setSearch] = useState("");
    const [riskFilter, setRiskFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedStatuses, setSelectedStatuses] = useState({});
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [monitoringError, setMonitoringError] = useState("");

    // FETCH FRAUD ALERTS AND LOW RISK TRANSACTIONS
    const fetchAlerts = async () => {

        setLoading(true);
        setError("");
        setMessage("");
        setMonitoringError("");

        try {

            const alertResponse = await API.get("/fraud-alerts");

            const alertData = Array.isArray(alertResponse.data)
                ? alertResponse.data
                : [];

            setAlerts(alertData);

            const initialStatuses = {};

            alertData.forEach(alert => {
                initialStatuses[alert.alertId] =
                    alert.alertStatus || "OPEN";
            });

            setSelectedStatuses(initialStatuses);

        } catch (err) {

            console.error("Fraud Alerts API Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load fraud alerts."
            );

        }

        try {

            const transactionResponse = await API.get("/transactions");

            const transactionData = Array.isArray(transactionResponse.data)
                ? transactionResponse.data
                : [];

            const lowRiskTransactions = transactionData.filter(
                transaction => transaction.fraudRisk === "LOW_RISK"
            );

            setLowRiskCount(lowRiskTransactions.length);

        } catch (err) {

            console.error("Low Risk Count API Error:", err);

            setMonitoringError(
                "Unable to load LOW_RISK transaction count."
            );

        }

        setLoading(false);
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    // UPDATE ALERT STATUS
    const updateAlertStatus = async (alertId) => {

        const newStatus = selectedStatuses[alertId];

        if (!newStatus) return;

        try {

            setUpdatingId(alertId);
            setError("");
            setMessage("");

            await API.put(
                `/fraud-alerts/${alertId}/status`,
                null,
                {
                    params: {
                        status: newStatus
                    }
                }
            );

            setAlerts(previous =>
                previous.map(alert =>
                    alert.alertId === alertId
                        ? { ...alert, alertStatus: newStatus }
                        : alert
                )
            );

            setMessage(
                `Alert #${alertId} status updated successfully.`
            );

        } catch (err) {

            console.error("Alert Update Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update alert status."
            );

        } finally {

            setUpdatingId(null);

        }
    };

    // FILTER ACTUAL FRAUD ALERTS
    const filteredAlerts = alerts.filter(alert => {

        const transaction = alert.transaction || {};
        const searchText = search.trim().toLowerCase();

        const matchesSearch =
            String(alert.alertId ?? "")
                .toLowerCase().includes(searchText) ||

            (alert.description ?? "")
                .toLowerCase().includes(searchText) ||

            (alert.riskLevel ?? "")
                .toLowerCase().includes(searchText) ||

            String(transaction.transactionReference ?? "")
                .toLowerCase().includes(searchText);

        const matchesRisk =
            riskFilter === "ALL" ||
            alert.riskLevel === riskFilter;

        const matchesStatus =
            statusFilter === "ALL" ||
            alert.alertStatus === statusFilter;

        return matchesSearch && matchesRisk && matchesStatus;
    });

    // SUMMARY COUNTS
    const highRiskCount = alerts.filter(
        alert => alert.riskLevel === "HIGH_RISK"
    ).length;

    const mediumRiskCount = alerts.filter(
        alert => alert.riskLevel === "MEDIUM_RISK"
    ).length;

    const openCount = alerts.filter(
        alert => alert.alertStatus === "OPEN"
    ).length;

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) return "—";

        const parsedDate = new Date(date);

        return isNaN(parsedDate.getTime())
            ? "—"
            : parsedDate.toLocaleString("en-IN");
    };

    // EXPORT FILTERED ALERTS TO CSV
    const exportAlerts = () => {

        const headers = [
            "Alert ID",
            "Transaction Reference",
            "Risk Level",
            "Description",
            "Alert Date",
            "Status"
        ];

        const rows = filteredAlerts.map(alert => [
            alert.alertId,
            alert.transaction?.transactionReference || "",
            alert.riskLevel || "",
            alert.description || "",
            formatDate(alert.createdAt),
            alert.alertStatus || "OPEN"
        ]);

        const escapeCSV = (value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csvContent = [
            headers,
            ...rows
        ]
            .map(row => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "FraudShield_Alerts.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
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
                            placeholder="Search transactions, customers..."
                        />
                    </div>

                    <div className="topbar-right">

                        <div className="notification">
                            <Bell size={20} />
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
                        <h1>Fraud Alerts</h1>

                        <p>
                            Monitor suspicious activities and manage fraud alerts.
                        </p>
                    </div>

                    <div className="fraud-heading-actions">

                        <button
                            className="export-button"
                            onClick={exportAlerts}
                            disabled={loading || filteredAlerts.length === 0}
                        >
                            <Download size={17} />
                            Export CSV
                        </button>

                        <button
                            className="refresh-button"
                            onClick={fetchAlerts}
                            disabled={loading}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                    </div>

                </section>

                {/* SUMMARY CARDS */}
                <section className="fraud-summary">

                    <div className="fraud-summary-card">

                        <div className="fraud-summary-icon total">
                            <ShieldAlert size={22} />
                        </div>

                        <div>
                            <p>Total Alerts</p>
                            <h2>{alerts.length}</h2>
                        </div>

                    </div>

                    <div className="fraud-summary-card">

                        <div className="fraud-summary-icon high">
                            <AlertTriangle size={22} />
                        </div>

                        <div>
                            <p>High Risk Alerts</p>
                            <h2>{highRiskCount}</h2>
                        </div>

                    </div>

                    <div className="fraud-summary-card">

                        <div className="fraud-summary-icon medium">
                            <Clock size={22} />
                        </div>

                        <div>
                            <p>Medium Risk Alerts</p>
                            <h2>{mediumRiskCount}</h2>
                        </div>

                    </div>

                    <div className="fraud-summary-card">

                        <div className="fraud-summary-icon low">
                            <ShieldCheck size={22} />
                        </div>

                        <div>
                            <p>Low Risk Transactions</p>
                            <h2>
                                {loading ? "..." : lowRiskCount}
                            </h2>
                            <small>Monitoring only</small>
                        </div>

                    </div>

                    <div className="fraud-summary-card">

                        <div className="fraud-summary-icon open">
                            <AlertTriangle size={22} />
                        </div>

                        <div>
                            <p>Open Alerts</p>
                            <h2>{openCount}</h2>
                        </div>

                    </div>

                </section>

                {monitoringError && (
                    <p className="fraud-error">
                        {monitoringError}
                    </p>
                )}

                {/* ALERT TABLE */}
                <section className="fraud-panel">

                    <div className="fraud-toolbar">

                        <div className="fraud-search">

                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search alert ID, description, reference, risk..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                        </div>

                        <select
                            value={riskFilter}
                            onChange={(e) => setRiskFilter(e.target.value)}
                        >
                            <option value="ALL">All Risk Levels</option>
                            <option value="HIGH_RISK">High Risk</option>
                            <option value="MEDIUM_RISK">Medium Risk</option>
                            <option value="LOW_RISK">Low Risk</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="OPEN">Open</option>
                            <option value="INVESTIGATING">Investigating</option>
                            <option value="RESOLVED">Resolved</option>
                        </select>

                    </div>

                    {loading && (
                        <p className="fraud-message">
                            Loading fraud alerts...
                        </p>
                    )}

                    {error && (
                        <p className="fraud-error">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="fraud-success">
                            {message}
                        </p>
                    )}

                    {!loading && !error && (

                        <>

                            {riskFilter === "LOW_RISK" && (

                                <div className="low-risk-information">

                                    <ShieldCheck size={21} />

                                    <div>
                                        <strong>
                                            LOW_RISK Transaction Monitoring
                                        </strong>

                                        <p>
                                            {lowRiskCount} low-risk transactions are
                                            currently being monitored. These transactions
                                            do not generate fraud alerts.
                                        </p>
                                    </div>

                                </div>

                            )}

                            <div className="fraud-table-wrapper">

                                <table className="fraud-table">

                                    <thead>
                                        <tr>
                                            <th>Alert ID</th>
                                            <th>Transaction Ref</th>
                                            <th>Risk Level</th>
                                            <th>Description</th>
                                            <th>Alert Date</th>
                                            <th>Status</th>
                                            <th>Update Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredAlerts.length > 0 ? (

                                            filteredAlerts.map(alert => (

                                                <tr key={alert.alertId}>

                                                    <td>
                                                        #{alert.alertId}
                                                    </td>

                                                    <td>
                                                        {alert.transaction?.transactionReference || "—"}
                                                    </td>

                                                    <td>
                                                        <span className={`fraud-badge ${
                                                            (alert.riskLevel || "").toLowerCase()
                                                        }`}>
                                                            {alert.riskLevel || "UNKNOWN"}
                                                        </span>
                                                    </td>

                                                    <td className="fraud-description">
                                                        {alert.description || "—"}
                                                    </td>

                                                    <td>
                                                        {formatDate(alert.createdAt)}
                                                    </td>

                                                    <td>
                                                        <span className={`fraud-status ${
                                                            (alert.alertStatus || "OPEN").toLowerCase()
                                                        }`}>
                                                            {alert.alertStatus || "OPEN"}
                                                        </span>
                                                    </td>

                                                    <td>

                                                        <div className="fraud-update-control">

                                                            <select
                                                                value={
                                                                    selectedStatuses[alert.alertId] ||
                                                                    alert.alertStatus ||
                                                                    "OPEN"
                                                                }
                                                                onChange={(e) =>
                                                                    setSelectedStatuses(previous => ({
                                                                        ...previous,
                                                                        [alert.alertId]: e.target.value
                                                                    }))
                                                                }
                                                            >
                                                                <option value="OPEN">Open</option>
                                                                <option value="INVESTIGATING">Investigating</option>
                                                                <option value="RESOLVED">Resolved</option>
                                                            </select>

                                                            <button
                                                                onClick={() =>
                                                                    updateAlertStatus(alert.alertId)
                                                                }
                                                                disabled={
                                                                    updatingId === alert.alertId ||
                                                                    (selectedStatuses[alert.alertId] || alert.alertStatus) === alert.alertStatus
                                                                }
                                                            >
                                                                {updatingId === alert.alertId
                                                                    ? "Saving..."
                                                                    : "Update"}
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>

                                            ))

                                        ) : (

                                            <tr>
                                                <td colSpan="7" className="fraud-empty">

                                                    {riskFilter === "LOW_RISK"
                                                        ? "No LOW_RISK fraud alerts. These transactions are monitored separately."
                                                        : "No fraud alerts found."}

                                                </td>
                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </>

                    )}

                    {!loading && !error && (

                        <div className="fraud-footer">
                            Showing {filteredAlerts.length} of {alerts.length} alerts
                        </div>

                    )}

                </section>

                {/* COMMON FOOTER */}
                <PageFooter />

            </main>

        </div>
    );
}

export default FraudAlerts;
