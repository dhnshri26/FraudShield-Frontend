
import React, { useEffect, useState } from "react";

import {
    Search,
    Bell,
    TrendingUp,
    Activity,
    AlertTriangle,
    ShieldAlert,
    Users,
    CreditCard,
    ArrowLeftRight,
    RefreshCw,
    X
} from "lucide-react";

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import Sidebar from "../components/Sidebar";
import PageFooter from "../components/PageFooter";
import API from "../services/api";

import "../styles/Dashboard.css";

function Dashboard() {

    const [dashboardData, setDashboardData] = useState({
        totalCustomers: 0,
        totalAccounts: 0,
        totalTransactions: 0,
        totalFraudAlerts: 0,
        highRiskTransactions: 0,
        mediumRiskTransactions: 0,
        lowRiskTransactions: 0,
        successfulTransactions: 0,
        failedTransactions: 0
    });

    const [transactions, setTransactions] = useState([]);
    const [alerts, setAlerts] = useState([]);

    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [notificationLoading, setNotificationLoading] = useState(false);
    const [notificationError, setNotificationError] = useState("");

    const [chartLoading, setChartLoading] = useState(true);
    const [chartError, setChartError] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH DASHBOARD STATISTICS
    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            const response = await API.get("/dashboard/statistics");
            setDashboardData(response.data);

            setError("");

        } catch (err) {
            console.error("Dashboard API Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics."
            );

        } finally {
            setLoading(false);
        }
    };

    // FETCH REAL TRANSACTIONS
    const fetchTransactionActivity = async () => {
        try {
            setChartLoading(true);
            setChartError("");

            const response = await API.get("/transactions");

            setTransactions(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error("Transaction Activity Error:", err);

            setChartError(
                err.response?.data?.message ||
                "Unable to load transaction activity."
            );

        } finally {
            setChartLoading(false);
        }
    };

    // FETCH REAL FRAUD ALERTS
    const fetchNotifications = async () => {
        try {
            setNotificationLoading(true);
            setNotificationError("");

            const response = await API.get("/fraud-alerts");

            setAlerts(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error("Notification API Error:", err);

            setNotificationError(
                err.response?.data?.message ||
                "Unable to load notifications."
            );

        } finally {
            setNotificationLoading(false);
        }
    };

    // INITIAL DATA FETCH
    useEffect(() => {
        fetchDashboardData();
        fetchTransactionActivity();
        fetchNotifications();
    }, []);

    // OPEN FRAUD ALERT COUNT
    const notificationCount = alerts.filter(
        alert => alert.alertStatus === "OPEN"
    ).length;

    // HIGH AND MEDIUM RISK NOTIFICATIONS
    const visibleNotifications = alerts
        .filter(alert =>
            ["HIGH_RISK", "MEDIUM_RISK"].includes(alert.riskLevel)
        )
        .sort((a, b) =>
            new Date(b.alertDate || b.createdAt || 0) -
            new Date(a.alertDate || a.createdAt || 0)
        )
        .slice(0, 5);

    // FORMAT NOTIFICATION DATE
    const formatNotificationDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        return isNaN(parsedDate.getTime())
            ? "Date unavailable"
            : parsedDate.toLocaleString("en-IN");
    };

    // LAST 7 DAYS CHART DATA
    const chartData = Array.from({ length: 7 }, (_, index) => {

        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - (6 - index));

        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const count = transactions.filter(transaction => {

            if (!transaction.transactionDate) return false;

            const transactionDate = new Date(
                transaction.transactionDate
            );

            return (
                !isNaN(transactionDate.getTime()) &&
                transactionDate >= date &&
                transactionDate < nextDate
            );

        }).length;

        return {
            day: date.toLocaleDateString("en-IN", {
                weekday: "short"
            }),
            transactions: count
        };

    });

    // STATISTICS
    const stats = [
        {
            title: "Total Customers",
            value: dashboardData.totalCustomers,
            change: "Live data",
            icon: <Users />,
            color: "blue"
        },
        {
            title: "Total Accounts",
            value: dashboardData.totalAccounts,
            change: "Live data",
            icon: <CreditCard />,
            color: "purple"
        },
        {
            title: "Total Transactions",
            value: dashboardData.totalTransactions,
            change: "Live data",
            icon: <ArrowLeftRight />,
            color: "green"
        },
        {
            title: "Fraud Alerts",
            value: dashboardData.totalFraudAlerts,
            change: "Live data",
            icon: <ShieldAlert />,
            color: "red"
        }
    ];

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

                    {/* SEARCH */}
                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search transactions, customers..."
                        />
                    </div>

                    <div className="topbar-right">

                        {/* NOTIFICATION BELL */}
                        <div className="notification notification-wrapper">

                            <button
                                type="button"
                                className="notification-trigger"
                                onClick={() => {
                                    const nextState = !notificationsOpen;
                                    setNotificationsOpen(nextState);

                                    if (nextState) {
                                        fetchNotifications();
                                    }
                                }}
                                aria-label="Open notifications"
                                aria-expanded={notificationsOpen}
                            >
                                <Bell size={20} />

                                {notificationCount > 0 && (
                                    <span className="notification-count">
                                        {notificationCount > 99
                                            ? "99+"
                                            : notificationCount}
                                    </span>
                                )}

                            </button>

                            {/* NOTIFICATION DROPDOWN */}
                            {notificationsOpen && (

                                <div className="notification-dropdown">

                                    <div className="notification-dropdown-header">

                                        <div>
                                            <h3>Notifications</h3>

                                            <p>
                                                {notificationCount} open fraud alerts
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            className="notification-close"
                                            onClick={() => setNotificationsOpen(false)}
                                        >
                                            <X size={18} />
                                        </button>

                                    </div>

                                    <div className="notification-list">

                                        {notificationLoading ? (

                                            <p className="notification-empty">
                                                Loading notifications...
                                            </p>

                                        ) : notificationError ? (

                                            <p className="notification-error">
                                                {notificationError}
                                            </p>

                                        ) : visibleNotifications.length > 0 ? (

                                            visibleNotifications.map((alert) => (

                                                <div
                                                    className="notification-item"
                                                    key={alert.alertId}
                                                >

                                                    <div className={`notification-item-icon ${
                                                        alert.riskLevel === "HIGH_RISK"
                                                            ? "notification-high"
                                                            : "notification-medium"
                                                    }`}>
                                                        <ShieldAlert size={18} />
                                                    </div>

                                                    <div className="notification-item-details">

                                                        <strong>
                                                            {alert.riskLevel === "HIGH_RISK"
                                                                ? "High Risk Alert"
                                                                : "Medium Risk Alert"}
                                                        </strong>

                                                        <p>
                                                            {alert.description ||
                                                                "Suspicious transaction detected."}
                                                        </p>

                                                        <small>
                                                            {formatNotificationDate(
                                                                alert.alertDate ||
                                                                alert.createdAt ||
                                                                alert.transaction?.transactionDate
                                                            )}
                                                        </small>

                                                        <span className={`notification-status ${
                                                            alert.alertStatus === "OPEN"
                                                                ? "notification-status-open"
                                                                : "notification-status-closed"
                                                        }`}>
                                                            {alert.alertStatus || "OPEN"}
                                                        </span>

                                                    </div>

                                                </div>

                                            ))

                                        ) : (

                                            <p className="notification-empty">
                                                No fraud notifications found.
                                            </p>

                                        )}

                                    </div>

                                    <div className="notification-dropdown-footer">

                                        <button
                                            type="button"
                                            onClick={() => {
                                                window.location.href = "/fraud-alerts";
                                            }}
                                        >
                                            View All Alerts
                                        </button>

                                    </div>

                                </div>

                            )}

                        </div>

                        {/* ADMIN PROFILE */}
                        <div className="admin-profile">

                            <div className="admin-avatar">
                                A
                            </div>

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
                        <h1>Dashboard Overview</h1>

                        <p>
                            Monitor your financial security and transaction activities.
                        </p>
                    </div>

                    <div className="live-status">
                        <span></span>
                        System Monitoring
                    </div>

                </section>

                {/* LOADING AND ERROR */}
                {loading && <p>Loading dashboard statistics...</p>}

                {error && (
                    <p style={{ color: "red", margin: "15px 0" }}>
                        {error}
                    </p>
                )}

                {/* STATISTICS CARDS */}
                <section className="stats-grid">

                    {stats.map((item, index) => (

                        <div className="stat-card" key={index}>

                            <div className="stat-top">

                                <div className={`stat-icon ${item.color}`}>
                                    {item.icon}
                                </div>

                                <span className="stat-change">
                                    {item.change}
                                </span>

                            </div>

                            <p>{item.title}</p>

                            <h2>
                                {loading
                                    ? "..."
                                    : Number(item.value ?? 0).toLocaleString("en-IN")}
                            </h2>

                        </div>

                    ))}

                </section>

                {/* ANALYTICS */}
                <section className="analytics-grid">

                    {/* TRANSACTION ACTIVITY */}
                    <div className="panel chart-panel">

                        <div className="panel-heading">

                            <div>
                                <h3>Transaction Activity</h3>
                                <p>Actual transactions over the last 7 days</p>
                            </div>

                            <button
                                className="refresh-button"
                                onClick={fetchTransactionActivity}
                                disabled={chartLoading}
                            >
                                <RefreshCw
                                    size={16}
                                    className={chartLoading ? "spin" : ""}
                                />
                                Refresh
                            </button>

                        </div>

                        <div className="chart-container">

                            {chartLoading ? (

                                <p>Loading transaction activity...</p>

                            ) : chartError ? (

                                <p style={{ color: "red" }}>
                                    {chartError}
                                </p>

                            ) : (

                                <ResponsiveContainer width="100%" height="100%">

                                    <AreaChart data={chartData}>

                                        <defs>
                                            <linearGradient
                                                id="transactionGradient"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="5%"
                                                    stopColor="#2563eb"
                                                    stopOpacity={0.25}
                                                />

                                                <stop
                                                    offset="95%"
                                                    stopColor="#2563eb"
                                                    stopOpacity={0}
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="day"
                                            axisLine={false}
                                            tickLine={false}
                                        />

                                        <YAxis
                                            allowDecimals={false}
                                            axisLine={false}
                                            tickLine={false}
                                        />

                                        <Tooltip />

                                        <Area
                                            type="monotone"
                                            dataKey="transactions"
                                            name="Transactions"
                                            stroke="#2563eb"
                                            strokeWidth={3}
                                            fill="url(#transactionGradient)"
                                        />

                                    </AreaChart>

                                </ResponsiveContainer>

                            )}

                        </div>

                    </div>

                    {/* FRAUD RISK OVERVIEW */}
                    <div className="panel risk-panel">

                        <div className="panel-heading">

                            <div>
                                <h3>Fraud Risk Overview</h3>
                                <p>Detected risk categories</p>
                            </div>

                            <Activity size={21} />

                        </div>

                        <div className="risk-item">
                            <div>
                                <span>High Risk</span>
                                <strong>
                                    {loading ? "..." : dashboardData.highRiskTransactions}
                                </strong>
                            </div>

                            <div className="risk-track">
                                <div className="risk-fill high"></div>
                            </div>
                        </div>

                        <div className="risk-item">
                            <div>
                                <span>Medium Risk</span>
                                <strong>
                                    {loading ? "..." : dashboardData.mediumRiskTransactions}
                                </strong>
                            </div>

                            <div className="risk-track">
                                <div className="risk-fill medium"></div>
                            </div>
                        </div>

                        <div className="risk-item">
                            <div>
                                <span>Low Risk</span>
                                <strong>
                                    {loading ? "..." : dashboardData.lowRiskTransactions}
                                </strong>
                            </div>

                            <div className="risk-track">
                                <div className="risk-fill low"></div>
                            </div>
                        </div>

                        <div className="risk-total">
                            <AlertTriangle size={18} />

                            {loading
                                ? "Loading fraud alerts..."
                                : `${dashboardData.totalFraudAlerts} total fraud alerts detected`}
                        </div>

                    </div>

                </section>

                {/* RECENT FRAUD ALERTS */}
                <section className="panel alerts-panel">

                    <div className="panel-heading">

                        <div>
                            <h3>Recent Fraud Alerts</h3>
                            <p>Latest suspicious transaction activities</p>
                        </div>

                        <span
                            className="view-all"
                            onClick={() => window.location.href = "/fraud-alerts"}
                            style={{ cursor: "pointer" }}
                        >
                            View All
                        </span>

                    </div>

                    <div className="alert-row">
                        <div className="alert-icon high-alert">
                            <ShieldAlert size={19} />
                        </div>

                        <div className="alert-details">
                            <strong>High Risk Transaction</strong>
                            <small>Unusual transaction amount detected</small>
                        </div>

                        <span className="risk-badge high-badge">
                            High Risk
                        </span>
                    </div>

                    <div className="alert-row">
                        <div className="alert-icon medium-alert">
                            <AlertTriangle size={19} />
                        </div>

                        <div className="alert-details">
                            <strong>Unusual Location Activity</strong>
                            <small>Transaction from an unseen location</small>
                        </div>

                        <span className="risk-badge medium-badge">
                            Medium Risk
                        </span>
                    </div>

                    <div className="alert-row">
                        <div className="alert-icon success-alert">
                            <TrendingUp size={19} />
                        </div>

                        <div className="alert-details">
                            <strong>Transaction Monitoring Active</strong>
                            <small>Transaction monitoring is running</small>
                        </div>

                        <span className="risk-badge normal-badge">
                            Normal
                        </span>
                    </div>

                </section>

                {/* COMMON FOOTER */}
                <PageFooter />

            </main>

        </div>
    );
}

export default Dashboard;
