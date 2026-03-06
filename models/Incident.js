const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema({
    trackingId: { type: String, required: true, unique: true },
    type: {
        type: String,
        required: true,
        enum: [
            "Accident",
            "Fire",
            "Water Leak",
            "Power Outage",
            "Infrastructure Issue",
        ],
    },
    locationName: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    description: { type: String },
    severity: { type: Number, required: true, min: 1, max: 5 },
    peopleAffected: { type: Number, required: true, default: 0 },
    locationImportance: { type: Number, default: 3, min: 1, max: 5 },
    timestamp: { type: Date, default: Date.now },
    priorityScore: { type: Number },
    priorityCategory: { type: String },
    recommendedResources: [{ type: String }],
    status: {
        type: String,
        enum: ["Reported", "Investigating", "Team Dispatched", "Resolved"],
        default: "Reported",
    },
});

module.exports = mongoose.model("Incident", incidentSchema);
