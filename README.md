# Theta - Smart Response & Resource Coordination System

**Theta** (formerly UrbanShield) is a decision-support platform designed to assist city administrators in prioritizing incidents and coordinating response resources for urban issues.

## Features
- **Public Reporting Portal**: Citizens can report incidents with location, severity, and description.
- **Priority Scoring Engine**: Automatically calculates priority using `(Severity × 5) + (People Affected × 3) + (Location Importance × 2)`.
- **Resource Recommendation Engine**: Suggests appropriate responder teams.
- **Admin Dashboard**: Live Command Center interface built with dark-mode, glassmorphism aesthetics.
- **Real-Time Updates**: Leverages Socket.io to push new incidents and status updates instantly to the dashboard.
- **Live Maps & Charts**: Uses Leaflet.js for geographic tactical maps and Chart.js for analytics.
- **Public Tracking System**: Reporters receive a unique THETA tracking ID to monitor incident status.

## Technology Stack
- **Frontend**: HTML5, Vanilla JavaScript, CSS variables (Glassmorphism), Bootstrap 5, Leaflet.js, Chart.js.
- **Backend**: Node.js, Express.js, Socket.io (WebSockets).
- **Database**: MongoDB (Mongoose ODM).

## Architecture Overview
Theta follows an event-driven MVC pattern:
1. Client submits report -> `POST /api/incidents`.
2. Controller calculates Priority Score and Category, generates a Tracking ID, and saves to MongoDB.
3. Express server emits `new-incident` Socket event.
4. Admin Dashboard clients receive the event, dynamically updating charts, lists, and the map without refreshing.

## Database Schema (`Incident`)
- `trackingId` (String)
- `type` (String: Accident, Fire, Leak, Outage, etc.)
- `locationName`, `lat`, `lng`
- `severity` (1-5)
- `peopleAffected` (Number)
- `priorityScore` (Computed)
- `status` (Enum: Reported, Investigating, Dispatched, Resolved)

## API Endpoints
- `POST /api/incidents` : Create a new incident.
- `GET /api/incidents` : Fetch all recent incidents (ordered by time).
- `PUT /api/incidents/:id/status` : Update the status of an incident.
- `GET /api/incidents/track/:trackingId` : Fetch an incident by public tracking ID.

## Setup & Deployment Instructions
1. Ensure you have **Node.js** and **MongoDB** installed and running on your system.
2. Clone or download this directory.
3. Open a terminal in the project directory (`c:\Users\rohit\Desktop\VIT\REPO\Theta`)
4. Run `npm install` to install Express, Mongoose, Cors, and Socket.io.
5. Make sure your local MongoDB instance is active on port 27017, or update the `.env` file with your `MONGO_URI`.
6. Run `node server.js` to start the backend.
7. Open a browser:
   - Public Portal: `http://localhost:5000/index.html`
   - Tracker: `http://localhost:5000/track.html`
   - Admin Dashboard: `http://localhost:5000/admin.html`
