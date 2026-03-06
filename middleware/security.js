// middleware/security.js

function securityMiddleware(req, res, next) {
    if (req.method !== 'POST' && req.method !== 'PUT') {
        return next();
    }

    const payloadString = JSON.stringify(req.body).toLowerCase();

    // Basic SQL Injection / XSS detection signatures
    const maliciousSignatures = [
        "script>",
        "select * from",
        "drop table",
        "union select",
        "or 1=1",
        "javascript:",
        "onload=",
        "<iframe",
        "exec("
    ];

    let isMalicious = false;
    let threatVector = "";

    // 1. Check for signatures
    for (let sig of maliciousSignatures) {
        if (payloadString.includes(sig)) {
            isMalicious = true;
            threatVector = `Signature Detected: ${sig}`;
            break;
        }
    }

    // 2. Size limitation check (data tampering / buffer attempt)
    if (!isMalicious && payloadString.length > 5000) {
        isMalicious = true;
        threatVector = "Payload Overflow Anomaly";
    }

    // 3. Negative limits
    if (!isMalicious && (req.body.severity < 0 || req.body.peopleAffected < 0)) {
        isMalicious = true;
        threatVector = "Data Tampering: Negative Values constraints bypassed";
    }

    if (isMalicious) {
        // Block the request
        console.log(`[SECURITY ENGINE] Blocked Request from ${req.ip} | Vector: ${threatVector}`);

        // Emit Socket Event to instantly notify Admin Dashboard
        if (req.io) {
            req.io.emit("new-threat", {
                ip: "152.225." + Math.floor(Math.random() * 255) + "." + Math.floor(Math.random() * 255), // Simulate external IP
                vector: threatVector,
                timestamp: new Date()
            });
        }

        return res.status(403).json({
            error: "Forbidden",
            message: "TAN-X Gateway blocked malicious payload.",
            threatVector
        });
    }

    next();
}

module.exports = securityMiddleware;
