
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
    LayoutDashboard,
    ArrowLeftRight,
    ShieldAlert,
    Users,
    CreditCard,
    Settings,
    LogOut
} from "lucide-react";

function Sidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Transactions",
            path: "/transactions",
            icon: ArrowLeftRight
        },
        {
            name: "Fraud Alerts",
            path: "/fraud-alerts",
            icon: ShieldAlert
        },
        {
            name: "Customers",
            path: "/customers",
            icon: Users
        },
        {
            name: "Accounts",
            path: "/accounts",
            icon: CreditCard
        },
        {
            name: "Settings",
            path: "/settings",
            icon: Settings
        }
    ];

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    return (
        <aside className="sidebar">

            <div className="brand">
                <div className="brand-icon">
                    <ShieldAlert size={24} />
                </div>

                <div>
                    <h2>FraudShield</h2>
                    <span>FINANCIAL SECURITY</span>
                </div>
            </div>

            <p className="menu-label">MAIN MENU</p>

            <nav>
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.path}
                            className={`sidebar-link ${
                                location.pathname === item.path ? "active" : ""
                            }`}
                            onClick={() => navigate(item.path)}
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="sidebar-bottom">
                <button
                    className="sidebar-link"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    );
}

export default Sidebar;
