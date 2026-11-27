
import React, { useEffect, useState } from "react";

import {
    Search,
    Bell,
    RefreshCw,
    ArrowLeftRight,
    ShieldAlert
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import PageFooter from "../components/PageFooter";
import API from "../services/api";

import "../styles/Dashboard.css";
import "../styles/Transactions.css";

function Transactions() {

    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [riskFilter, setRiskFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH TRANSACTIONS
    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/transactions");

            setTransactions(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error("Transaction API Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load transactions."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    // FILTER TRANSACTIONS
    const filteredTransactions = transactions.filter((transaction) => {

        const searchText = search.toLowerCase();

        const matchesSearch =
            String(transaction.transactionId ?? "").includes(searchText) ||
            (transaction.transactionReference ?? "").toLowerCase().includes(searchText) ||
            (transaction.location ?? "").toLowerCase().includes(searchText) ||
            (transaction.transactionType ?? "").toLowerCase().includes(searchText);

        const matchesStatus =
            statusFilter === "ALL" ||
            transaction.status === statusFilter;

        const matchesRisk =
            riskFilter === "ALL" ||
            transaction.fraudRisk === riskFilter;

        return matchesSearch && matchesStatus && matchesRisk;
    });

    // FORMAT AMOUNT
    const formatAmount = (amount) => {
        return Number(amount ?? 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "—";

        const parsedDate = new Date(date);

        return isNaN(parsedDate.getTime())
            ? "—"
            : parsedDate.toLocaleString("en-IN");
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
                        <h1>Transaction Management</h1>

                        <p>
                            Monitor, search and manage all financial transactions.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchTransactions}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </section>

                {/* SUMMARY */}
                <div className="transaction-summary">

                    <div className="transaction-summary-card">
                        <ArrowLeftRight size={23} />

                        <div>
                            <p>Total Transactions</p>
                            <h2>{transactions.length}</h2>
                        </div>
                    </div>

                    <div className="transaction-summary-card">
                        <ShieldAlert size={23} />

                        <div>
                            <p>High Risk Transactions</p>

                            <h2>
                                {transactions.filter(
                                    item => item.fraudRisk === "HIGH_RISK"
                                ).length}
                            </h2>
                        </div>
                    </div>

                </div>

                {/* TRANSACTION TABLE */}
                <div className="transactions-panel">

                    <div className="transaction-toolbar">

                        <div className="transaction-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search by ID, reference, location..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="SUCCESS">Success</option>
                            <option value="FAILED">Failed</option>
                        </select>

                        <select
                            value={riskFilter}
                            onChange={(e) => setRiskFilter(e.target.value)}
                        >
                            <option value="ALL">All Risk Levels</option>
                            <option value="HIGH_RISK">High Risk</option>
                            <option value="MEDIUM_RISK">Medium Risk</option>
                            <option value="LOW_RISK">Low Risk</option>
                        </select>

                    </div>

                    {loading && (
                        <p className="transaction-message">
                            Loading transactions...
                        </p>
                    )}

                    {error && (
                        <p className="transaction-error">
                            {error}
                        </p>
                    )}

                    {!loading && !error && (

                        <div className="transaction-table-wrapper">

                            <table className="transaction-table">

                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Reference</th>
                                        <th>Account ID</th>
                                        <th>Amount</th>
                                        <th>Type</th>
                                        <th>Location</th>
                                        <th>Status</th>
                                        <th>Fraud Risk</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredTransactions.length > 0 ? (

                                        filteredTransactions.map((transaction) => (

                                            <tr key={transaction.transactionId}>

                                                <td>
                                                    #{transaction.transactionId}
                                                </td>

                                                <td>
                                                    {transaction.transactionReference || "—"}
                                                </td>

                                                <td>
                                                    {transaction.account?.accountId ?? "—"}
                                                </td>

                                                <td className="amount-cell">
                                                    {formatAmount(transaction.amount)}
                                                </td>

                                                <td>
                                                    {transaction.transactionType || "—"}
                                                </td>

                                                <td>
                                                    {transaction.location || "—"}
                                                </td>

                                                <td>
                                                    <span className={`transaction-badge ${
                                                        (transaction.status || "").toLowerCase()
                                                    }`}>
                                                        {transaction.status || "UNKNOWN"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className={`transaction-badge ${
                                                        (transaction.fraudRisk || "low_risk").toLowerCase()
                                                    }`}>
                                                        {transaction.fraudRisk || "LOW_RISK"}
                                                    </span>
                                                </td>

                                                <td>
                                                    {formatDate(transaction.transactionDate)}
                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="9" className="empty-message">
                                                No transactions found.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>
                    )}

                    {!loading && !error && (
                        <div className="transaction-footer">
                            Showing {filteredTransactions.length} of {transactions.length} transactions
                        </div>
                    )}

                </div>

                {/* COMMON FOOTER */}
                <PageFooter />

            </main>

        </div>
    );
}

export default Transactions;
