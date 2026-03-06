// Global State
let incidents = [];
let map;
let markers = {};
let categoryChartInstance = null;

const socket = io();

document.addEventListener("DOMContentLoaded", () => {
    initMap();
    initClock();
    loadIncidents();

    // Socket Events
    socket.on("connect", () => {
        document.getElementById("connectionStatus").className = "me-4 text-cyan text-uppercase pulse";
        document.getElementById("connectionStatus").textContent = "● LINK ACTIVE";
    });

    socket.on("disconnect", () => {
        document.getElementById("connectionStatus").className = "me-4 text-red text-uppercase";
        document.getElementById("connectionStatus").textContent = "⚠ LINK OFFLINE";
    });

    socket.on("new-threat", (threat) => {
        // Handle blocked payloads from security engine
        let currentBlocked = parseInt(document.getElementById("blockedThreats").textContent);
        document.getElementById("blockedThreats").textContent = currentBlocked + 1;

        // Temporarily flash system status red
        const sysStatus = document.getElementById("sysStatusText");
        sysStatus.className = "text-red mb-0 pulse";
        sysStatus.textContent = "⚠ ATTACK BLOCKED";

        playAlertSound("Critical");

        setTimeout(() => {
            sysStatus.className = "text-cyan mb-0";
            sysStatus.textContent = "⬡ SECURE";
        }, 3000);
    });

    socket.on("new-incident", (incident) => {
        incidents.push(incident); // Add to list
        playAlertSound(incident.priorityCategory); // Play alert
        updateUI();
    });

    socket.on("status-update", (updatedIncident) => {
        const idx = incidents.findIndex(i => i._id === updatedIncident._id);
        if (idx !== -1) {
            incidents[idx] = updatedIncident;
            updateUI();
        }
    });
});

function initClock() {
    setInterval(() => {
        document.getElementById("liveTime").textContent = new Date().toLocaleTimeString();
    }, 1000);
}

function initMap() {
    map = L.map('map').setView([40.7128, -74.0060], 12); // Default to NYC area generally

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);
}

async function loadIncidents() {
    try {
        const res = await fetch("/api/incidents");
        incidents = await res.json();
        updateUI();
    } catch (err) {
        console.error("Failed to load incidents", err);
    }
}

function playAlertSound(category) {
    // Only play sound for High or Critical to avoid spam annoyance, or play for all if desired.
    if (category === "Critical" || category === "High") {
        const audio = document.getElementById("alertSound");
        if (audio) {
            audio.volume = 0.5;
            audio.play().catch(e => console.log("Audio play prevented by browser policy", e));
        }
    }
}

function updateUI() {
    updateStats();
    renderList();
    updateMapMarkers();
    updateChart();
}

function updateStats() {
    const active = incidents.filter(i => i.status !== "Resolved");
    document.getElementById("totalIncidents").textContent = active.length;
}

function renderList() {
    const container = document.getElementById("incidentList");
    container.innerHTML = "";

    if (incidents.length === 0) {
        container.innerHTML = `<div class="text-center text-muted p-4">No active incidents.</div>`;
        return;
    }

    // Sort incidents: By Priority Score (desc), then Time (desc)
    const sortedIncidents = [...incidents].sort((a, b) => {
        if (b.priorityScore !== a.priorityScore) {
            return b.priorityScore - a.priorityScore;
        }
        return new Date(b.timestamp) - new Date(a.timestamp);
    });

    sortedIncidents.forEach(inc => {
        if (inc.status === "Resolved") return; // Optionally hide resolved from immediate feed

        let priorityColor = "var(--cyber-cyan)";
        if (inc.priorityCategory === "Critical") priorityColor = "var(--cyber-red)";
        if (inc.priorityCategory === "High") priorityColor = "#ff9900";
        if (inc.priorityCategory === "Medium") priorityColor = "var(--cyber-cyan)";

        const card = document.createElement("div");
        card.className = `incident-card priority-${inc.priorityCategory}`;
        card.innerHTML = `
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div style="color: ${priorityColor}; font-weight: bold; font-size: 0.9rem;">
            [${inc.priorityCategory.toUpperCase()}] <span style="color: #ffffff; margin-left: 8px;">SCR:${inc.priorityScore}</span>
          </div>
          <span class="status-badge text-${inc.status === 'Resolved' ? 'muted' : 'cyan'}">${inc.status.toUpperCase()}</span>
        </div>
        <div class="mb-3" style="line-height: 1.4;">
          <span class="text-muted" style="font-size: 0.8rem;">LOC:</span> <span style="color: #ffffff; font-weight: bold;">${inc.locationName}</span><br>
          <span class="text-muted" style="font-size: 0.8rem;">TYP:</span> <span class="text-cyan">${inc.type}</span>
        </div>
        <div class="d-flex flex-wrap justify-content-between align-items-center pt-2" style="border-top: 1px dashed var(--cyber-border);">
          <div class="mb-2 mb-md-0" style="font-size: 0.75rem;">
            <span class="text-muted me-1">RSP:</span>
            ${inc.recommendedResources.map(r => `<span class="me-2" style="color: #00f0ff; text-shadow: 0 0 5px rgba(0,240,255,0.5);">${r}</span>`).join('')}
          </div>
          <select class="form-select form-select-sm w-auto py-0 px-2 text-cyan" style="height: 24px; font-size: 0.75rem;" onchange="updateStatus('${inc._id}', this.value)">
            <option style="background: var(--cyber-bg)" value="Reported" ${inc.status === 'Reported' ? 'selected' : ''}>REPORTED</option>
            <option style="background: var(--cyber-bg)" value="Investigating" ${inc.status === 'Investigating' ? 'selected' : ''}>INVESTIGATING</option>
            <option style="background: var(--cyber-bg)" value="Team Dispatched" ${inc.status === 'Team Dispatched' ? 'selected' : ''}>DISPATCHED</option>
            <option style="background: var(--cyber-bg)" value="Resolved" ${inc.status === 'Resolved' ? 'selected' : ''}>RESOLVED</option>
          </select>
        </div>
    `;
        container.appendChild(card);
    });
}

async function updateStatus(id, newStatus) {
    try {
        await fetch(`/api/incidents/${id}/status`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
        });
        // Socket will broadcast the update, handled in socket client
    } catch (err) {
        console.error("Error updating status", err);
    }
}

function updateMapMarkers() {
    // Clear existing
    for (let id in markers) {
        map.removeLayer(markers[id]);
    }
    markers = {};

    const bounds = [];

    incidents.forEach(inc => {
        if (inc.status === "Resolved") return;

        let markerColor = "#6b7280"; // Gray for Low
        if (inc.priorityCategory === "Critical") markerColor = "#ff3333"; // Red
        else if (inc.priorityCategory === "High") markerColor = "#ff9900"; // Orange
        else if (inc.priorityCategory === "Medium") markerColor = "#00e5ff"; // Cyan

        const circleMarker = L.circleMarker([inc.lat, inc.lng], {
            color: markerColor,
            fillColor: markerColor,
            fillOpacity: 0.8,
            weight: 2,
            radius: inc.priorityCategory === "Critical" ? 10 : 6
        }).addTo(map);

        circleMarker.bindPopup(`
      <div style="font-size: 0.8rem">
        <strong style="color: ${markerColor}">${inc.type}</strong><br>
        PRIORITY: ${inc.priorityCategory}<br>
        STATUS: ${inc.status}
      </div>
    `);

        markers[inc._id] = circleMarker;
        bounds.push([inc.lat, inc.lng]);
    });

    if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
}

function updateChart() {
    const active = incidents.filter(i => i.status !== "Resolved");

    const counts = {
        "Accident": 0, "Fire": 0, "Water Leak": 0, "Power Outage": 0, "Infrastructure Issue": 0
    };

    active.forEach(i => {
        if (counts[i.type] !== undefined) counts[i.type]++;
    });

    const ctx = document.getElementById("categoryChart").getContext("2d");

    if (categoryChartInstance) {
        categoryChartInstance.data.datasets[0].data = Object.values(counts);
        categoryChartInstance.update();
    } else {
        categoryChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Object.keys(counts),
                datasets: [{
                    label: 'THREATS',
                    data: Object.values(counts),
                    backgroundColor: 'rgba(0, 229, 255, 0.2)',
                    borderColor: '#00e5ff',
                    borderWidth: 2,
                    pointBackgroundColor: '#00e5ff',
                    pointRadius: 2,
                    fill: true,
                    tension: 0.2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#6b7280', stepSize: 1, font: { family: "'Share Tech Mono', monospace" } },
                        grid: { color: 'rgba(255,255,255,0.05)' }
                    },
                    x: {
                        ticks: { color: '#6b7280', font: { family: "'Share Tech Mono', monospace", size: 8 } },
                        grid: { display: false }
                    }
                }
            }
        });
    }
}
