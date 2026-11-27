# FraudShield – Frontend

FraudShield Frontend is the React-based user interface for the Financial Transaction Monitoring System. It provides an interactive dashboard to monitor transactions, customers, accounts, and fraud alerts.

## Features

- User login interface.
- Interactive dashboard.
- Transaction listing and monitoring.
- Transaction search and filtering.
- Fraud alerts management.
- Customer management.
- Bank account management.
- Profile and password settings.
- Light and dark theme.
- Responsive page layouts.
- API integration with Spring Boot backend.

## Technology Stack

- React
- JavaScript
- Vite
- HTML5
- CSS3
- Axios
- React Router
- Recharts
- Lucide React

## Project Structure

```text
fraudshield-frontend/
│
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── PageFooter.jsx
│   │   ├── Sidebar.jsx
│   │   └── StateCard.jsx
│   │
│   ├── pages/
│   │   ├── Accounts.jsx
│   │   ├── Customers.jsx
│   │   ├── Dashboard.jsx
│   │   ├── FraudAlerts.jsx
│   │   ├── Login.jsx
│   │   ├── Settings.jsx
│   │   └── Transactions.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── styles/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── package.json
└── vite.config.js
```

## Prerequisites

- Node.js
- npm
- Running FraudShield Spring Boot backend

## How to Run

1. Clone the repository:

```bash
git clone https://github.com/dhnshri26/FraudShield-Frontend.git
```

2. Open the project folder:

```bash
cd FraudShield-Frontend
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the application in your browser:

```text
http://localhost:5173
```

## Backend Integration

The frontend communicates with the Spring Boot backend through REST APIs.

Default API base URL:

```text
http://localhost:8080/api
```

Make sure the backend server and MySQL database are running before using the application.

## Main Modules

- Dashboard
- Transactions
- Fraud Alerts
- Customers
- Accounts
- Settings

## Project Purpose

This project demonstrates practical frontend development skills, React component architecture, API integration, state management, and modern user interface development.

## Author

Developed as part of a Java Full Stack Development project.



## Dashboard Preview
![FraudShield Dashboard](screenshots/Dash-board.png)
## Transactions Preview
![FraudShield Transactions](screenshots/Transaction.png)
## Fraud Alerts Preview
![FraudShield Fraud Alerts](screenshots/FraudAlerts.png)
## Customers Preview
![FraudShield Customers](screenshots/Customers.png)
## Accounts Preview
![FraudShield Accounts](screenshots/Account.png)
