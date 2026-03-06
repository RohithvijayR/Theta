# THETA // NEXUS COMMAND (Smart City Incident & Threat Platform)

A full-stack Node.js decision-support platform built for city administrators to track, prioritize, and allocate resources to physical urban incidents, while simultaneously defending against and logging active cyber-threats on the infrastructure.

---

## 🚀 Core Capabilities
* **Physical Incident Tracking**: A public web portal for citizens to report emergencies (Accidents, Fires, Outages, etc.) generating unique tracking UUIDs.
* **Algorithmic Priority Engine**: Auto-calculates Incident "Priority Scores" based on severity, people affected, and location importance to rank response needs.
* **TAN-X Security Gateway**: Custom middleware that intercepts the incoming API feed to block malicious payloads (SQL injections, XSS, payload floods) and re-routes threat data.
* **Nexus Command Dashboard**: A dark-mode, glassmorphic, real-time Socket.io admin control center featuring dynamic Leaflet.js map telemetry, and Chart.js analytics.
* **Simulation Suites**: Pre-packaged automation scripts for instantly generating fake physical incidents or launching synthetic cyber-attacks to test systems.

---

## 🛠 Tech Stack
* **Backend**: Node.js, Express.js, Socket.io (Real-time Events).
* **Database**: MongoDB / Mongoose (Data persistence layer).
* **Frontend**: HTML5, custom CSS variables/flex-grids, Vanilla DOM JS.
* **Libraries**: Bootstrap 5, Leaflet.js (Mapping), Chart.js (Analytics).

---

## ⚙️ Installation & Setup

1. **Prerequisites**: Ensure you have Node.js and MongoDB installed locally.
2. **Clone & Install**:
   ```bash
   npm install
   ```
3. **Environment**:
   Create a `.env` file in the root if you wish to override defaults:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/theta
   ```

---

## 🖥 How to Run The System

The platform has three main runtime components for live demonstration:

### 1. Launch the Main Server (The Core System)
Starts the backend, connects to MongoDB, and serves the UI.
*(Note: Starting the server intentionally purges the old database to provide a clean slate for demos).*
```bash
node server.js
```
* **Public Form**: `http://localhost:5000/`
* **Admin Dashboard**: `http://localhost:5000/admin.html`

### 2. Launch Physical Incident Telemetry (The Simulation)
Open a *new* terminal window. This script auto-generates randomized city emergencies (Fires, Car Crashes) in NYC.
```bash
node incident_sim.js
```
*Watch the Admin Dashboard map populate and the charts rise in real-time.*

### 3. Launch the TAN-X Cyber Attack (The Threat Test)
Open a *third* terminal window. This script attempts to forcibly inject SQL code and malicious `<script>` payloads into the database.
```bash
node simulate_attack.js
```
*You will see the terminal block the attacks natively (`403 Forbidden`). On the Admin Dashboard, the Top Bar will immediately turn red, trigger a radar alarm, and advance the "BLOCKED CYBER THREATS" counter.*

---

## 📡 API Reference
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/incidents` | Fetch an array of all active & past incidents |
| `POST`| `/api/incidents` | Submit a new incident (Protected by Security Middleware) |
| `PUT` | `/api/incidents/:id/status` | Update resolution status (Reported, Resolving) |
| `GET` | `/api/incidents/track/:trackingId` | Fetch payload for a specific citizen tracking UUID |
