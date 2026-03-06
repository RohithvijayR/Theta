const express = require("express");
const router = express.Router();
const Incident = require("../models/Incident");
const securityMiddleware = require("../middleware/security");

// 1. Helper function for Priority Score
const calculatePriority = (severity, peopleAffected, locationImportance) => {
    return (severity * 5) + (peopleAffected * 3) + (locationImportance * 2);
};

// 2. Helper function for Category
const getPriorityCategory = (score) => {
    if (score >= 40) return "Critical";
    if (score >= 30) return "High";
    if (score >= 20) return "Medium";
    return "Low";
};

// 3. Helper function for Recommended Resources
const getRecommendedResources = (type) => {
    switch (type) {
        case "Fire": return ["Fire Department", "Ambulance"];
        case "Accident": return ["Ambulance", "Police"];
        case "Water Leak": return ["Water Department"];
        case "Power Outage": return ["Electricity Board"];
        case "Infrastructure Issue": return ["Public Works Department"];
        default: return ["General Response Team"];
    }
};

// [POST] Create new Incident (Protected by Security Engine)
router.post("/", securityMiddleware, async (req, res) => {
    try {
        const {
            type,
            locationName,
            lat,
            lng,
            description,
            severity,
            peopleAffected,
            locationImportance = 3,
        } = req.body;

        const score = calculatePriority(severity, peopleAffected, locationImportance);
        const category = getPriorityCategory(score);
        const resources = getRecommendedResources(type);
        const trackingId = `THETA-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        const newIncident = new Incident({
            trackingId,
            type,
            locationName,
            lat,
            lng,
            description,
            severity,
            peopleAffected,
            locationImportance,
            priorityScore: score,
            priorityCategory: category,
            recommendedResources: resources,
        });

        const savedIncident = await newIncident.save();

        // Emit real-time event
        if (req.io) {
            req.io.emit("new-incident", savedIncident);
        }

        res.status(201).json(savedIncident);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create incident" });
    }
});

// [GET] Fetch all Incidents
router.get("/", async (req, res) => {
    try {
        const incidents = await Incident.find().sort({ timestamp: -1 });
        res.json(incidents);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch incidents" });
    }
});

// [PUT] Update Incident Status
router.put("/:id/status", async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const updatedIncident = await Incident.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!updatedIncident) {
            return res.status(404).json({ error: "Incident not found" });
        }

        // Emit real-time event
        if (req.io) {
            req.io.emit("status-update", updatedIncident);
        }

        res.json(updatedIncident);
    } catch (error) {
        res.status(500).json({ error: "Failed to update status" });
    }
});

// [GET] Fetch a single Incident by trackingId
router.get("/track/:trackingId", async (req, res) => {
    try {
        const { trackingId } = req.params;
        const incident = await Incident.findOne({ trackingId });
        if (!incident) {
            return res.status(404).json({ error: "Incident not found" });
        }
        res.json(incident);
    } catch (error) {
        res.status(500).json({ error: "Error fetching tracking data" });
    }
});

module.exports = router;
