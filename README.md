# Electronic Health Record (EHR) Management System

A modern, full-stack Electronic Health Record (EHR) Management System built with **React**, **Vite**, **Express**, and **SQL.js (SQLite)**.

---

## 🌟 Key Features

- **Unified Full-Stack Architecture**: Single-command startup (`npm run dev`) serving both the Express REST API and Vite React frontend on `http://localhost:3000`.
- **Role-Based Access Control (RBAC)**:
  - **Admin / Physician**: Full clinical dashboard, patient demographics management, physician directory, consultation record logging, relational analytics, and interactive SQL Console.
  - **Patient Portal**: Private medical record history, diagnosed prescriptions (Rx), and physician directory.
- **Interactive Relational SQL Console**: Execute live SQL queries against the embedded SQLite database with instant tabular results and database reset capability.
- **Printable Medical Summaries**: Generate and print official clinical consultation encounters formatted for hospital/clinical documentation.
- **Modern Clinical UI / 3D Background**: Dark-mode glassmorphic theme with interactive ECG/particle background animations and toast notifications.

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Application
```bash
npm run dev
```

### 3. Open in Browser
Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🔑 Quick 1-Click Demo Accounts

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin / Physician** | `admin@ehr.com` | `admin123` | Full clinical and administrative control |
| **Patient** | `john.doe@example.com` | `patient123` | Personal health records & prescriptions |

*(Quick 1-click login buttons are also available directly on the Portal Sign In modal).*

---

## 📡 Backend API Endpoints

- `GET /api/health` - Backend server health check & uptime
- `POST /api/auth/login` - User authentication (Admin & Patient)
- `POST /api/auth/signup` - User registration & linked patient creation
- `GET /api/auth/profile/:userId` - Retrieve profile info
- `PUT /api/auth/profile/:userId` - Update profile & credentials
- `GET /api/stats` - Clinical metrics & dashboard summary
- `GET /api/public-stats` - Landing page public metrics
- `GET /api/patients` - Query & search patient records
- `POST /api/patients` - Register a new patient
- `PUT /api/patients/:id` - Update patient demographics
- `DELETE /api/patients/:id` - Delete patient record
- `GET /api/doctors` - Physician directory
- `POST /api/doctors` - Add physician to roster
- `PUT /api/doctors/:id` - Update physician details
- `DELETE /api/doctors/:id` - Remove physician from roster
- `GET /api/medical-records` - Medical encounters & prescriptions
- `POST /api/medical-records` - Log new medical consultation
- `PUT /api/medical-records/:id` - Update clinical encounter
- `DELETE /api/medical-records/:id` - Delete clinical encounter
- `POST /api/sql` - Execute direct SQL queries (SELECT, INSERT, UPDATE, DELETE)
- `POST /api/reset` - Reset database to initial schema and sample seed data

---

## 🛠️ Production Build

To create an optimized production build and run it:

```bash
npm run build
npm start
```

