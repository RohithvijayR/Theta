const http = require('http');

const attackVectors = [
    { type: "Fire", locationName: "<script>alert('HACKED')</script>", severity: 5, peopleAffected: 100 },
    { type: "Accident", locationName: "Times Square'; DROP TABLE Incidents;--", severity: 2, peopleAffected: 5 },
    { type: "Water Leak", locationName: "Brooklyn", severity: -9999, peopleAffected: -1000 },
    { type: "Power Outage", locationName: "Harlem UNION SELECT username, password FROM users", severity: 4, peopleAffected: 200 }
];

function sendAttack() {
    const vector = attackVectors[Math.floor(Math.random() * attackVectors.length)];
    const requestData = JSON.stringify(vector);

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
            if (res.statusCode === 403) {
                console.log(`[+] Attack successfully BLOCKED by Security Engine (403). Vector: ${vector.locationName || vector.severity}`);
            } else {
                console.log(`[!] CRITICAL: Attack bypassed security! Status: ${res.statusCode}`);
            }
        });
    });

    req.on('error', (e) => {
        console.error(`Connection error: ${e.message}`);
    });

    req.write(requestData);
    req.end();
}

console.log("---------------------------------------");
console.log("☠️ THETA ATTACK SIMULATOR (TAN-X) ☠️");
console.log("---------------------------------------");
console.log("Firing 5 malicious payloads at API endpoints...");

let attackCount = 0;
const maxAttacks = 5;

const attackIntervalId = setInterval(() => {
    if (attackCount >= maxAttacks) {
        console.log("✅ Attack simulation complete! Firewall tested.");
        clearInterval(attackIntervalId);
        process.exit(0);
        return;
    }
    sendAttack();
    attackCount++;
}, 1000);
