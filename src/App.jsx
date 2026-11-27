
import React, {
    createContext,
    useEffect,
    useState
} from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import FraudAlerts from "./pages/FraudAlerts";
import Customers from "./pages/Customers";
import Accounts from "./pages/Accounts";
import Settings from "./pages/Settings";

import "./App.css";

export const ThemeContext = createContext();

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    return token ? children : <Navigate to="/" replace />;
}

function App() {

    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("fraudshield-theme");

        return savedTheme === "dark" ? "dark" : "light";
    });

    // Apply theme globally
    useEffect(() => {

        document.body.classList.remove(
            "light-theme",
            "dark-theme"
        );

        document.body.classList.add(`${theme}-theme`);

        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        localStorage.setItem(
            "fraudshield-theme",
            theme
        );

    }, [theme]);

    return (

        <ThemeContext.Provider value={{ theme, setTheme }}>

            <BrowserRouter>

                <div className={`app-theme-${theme}`}>

                    <Routes>

                        <Route
                            path="/"
                            element={<Login />}
                        />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/transactions"
                            element={
                                <ProtectedRoute>
                                    <Transactions />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/fraud-alerts"
                            element={
                                <ProtectedRoute>
                                    <FraudAlerts />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/customers"
                            element={
                                <ProtectedRoute>
                                    <Customers />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/accounts"
                            element={
                                <ProtectedRoute>
                                    <Accounts />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/settings"
                            element={
                                <ProtectedRoute>
                                    <Settings />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />

                    </Routes>

                </div>

            </BrowserRouter>

        </ThemeContext.Provider>

    );
}

export default App;
