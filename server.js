require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Pass Socket.io to req object to use in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Import Routes
const incidentRoutes = require("./routes/incidents");
app.use("/api/incidents", incidentRoutes);

// Database Connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/theta")
  .then(async () => {
    console.log("MongoDB connected");
    // Clear existing data on startup
    const Incident = require("./models/Incident");
    await Incident.deleteMany({});
    console.log("Purged old incident data.");
  })
  .catch((err) => console.log(err));

// Socket.io connection Event
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
