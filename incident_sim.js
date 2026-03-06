const http = require('http');

const incidentTypes = [
    "Accident", "Fire", "Water Leak", "Power Outage", "Infrastructure Issue"
];

// Focus on NYC coordinates as our map zooms there natively
const locations = [
    { name: "Times Square", lat: 40.7580, lng: -73.9855, importance: 5 },
    { name: "Central Park", lat: 40.7812, lng: -73.9665, importance: 3 },
    { name: "Brooklyn Bridge", lat: 40.7061, lng: -73.9969, importance: 5 },
    { name: "Wall Street", lat: 40.7074, lng: -74.0113, importance: 5 },
    { name: "Empire State Building", lat: 40.7484, lng: -73.9857, importance: 4 },
    { name: "Grand Central Terminal", lat: 40.7527, lng: -73.9772, importance: 5 },
    { name: "SoHo", lat: 40.7233, lng: -74.0030, importance: 3 },
    { name: "Harlem", lat: 40.8116, lng: -73.9465, importance: 3 },
    { name: "Battery Park", lat: 40.7033, lng: -74.0170, importance: 2 },
    { name: "JFK Airport Area", lat: 40.6413, lng: -73.7781, importance: 5 }
];

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sendIncident() {
    const locRaw = locations[getRandomInt(0, locations.length - 1)];
    const type = incidentTypes[getRandomInt(0, incidentTypes.length - 1)];

    // Heavily impacted critical areas vs minor issues
    const severity = getRandomInt(1, 5);
    const peopleAffected = getRandomInt(0, 150) * severity; // More severe = more people

    // Small random offset so points don't stack directly on top of each other
    const latSpread = (Math.random() - 0.5) * 0.05;
    const lngSpread = (Math.random() - 0.5) * 0.05;

    const requestData = JSON.stringify({
        type,
        locationName: locRaw.name + " (Simulated)",
        lat: locRaw.lat + latSpread,
        lng: locRaw.lng + lngSpread,
        severity,
        peopleAffected,
        locationImportance: locRaw.importance,
        description: "Automated simulation feed report."
    });

    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/incidents',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(requestData)
        }
    };

    const req = http.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
            if (res.statusCode === 201) {
                console.log(`[+] Sent ${type} near ${locRaw.name} | Severity: ${severity}/5`);
            } else {
                console.log(`[-] Failed to send: ${res.statusCode} ${body}`);
            }
        });
    });

    req.on('error', (e) => {
        console.error(`Status API connection error: ${e.message}`);
    });

    req.write(requestData);
    req.end();
}

console.log("---------------------------------------");
console.log("🚀 Theta City Incident Simulator 🚀");
console.log("---------------------------------------");
console.log("Injecting a burst of 5 dynamic live incidents to dashboard...");

let count = 0;
const maxIncidents = 5;

const intervalId = setInterval(() => {
    if (count >= maxIncidents) {
        console.log("✅ Simulation complete! Data injected successfully.");
        clearInterval(intervalId);
        process.exit(0);
        return;
    }
    sendIncident();
    count++;
}, 2000);
