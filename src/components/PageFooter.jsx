
import React from "react";
import { ShieldCheck } from "lucide-react";

function PageFooter() {
    return (
        <footer className="app-footer">
            <div className="footer-brand">
                <ShieldCheck size={18} />
                <span>FraudShield</span>
                <span className="footer-version">v1.0</span>
            </div>

            <p>
                © 2026 FraudShield. Financial Transaction Monitoring System.
            </p>

            <div className="footer-status">
                <span className="footer-status-dot"></span>
                System Active
            </div>
        </footer>
    );
}

export default PageFooter;
