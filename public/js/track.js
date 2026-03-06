document.addEventListener("DOMContentLoaded", () => {
    const trackForm = document.getElementById("trackForm");
    const resultCard = document.getElementById("resultCard");
    const errorCard = document.getElementById("errorCard");

    trackForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Reset views
        resultCard.classList.add("d-none");
        errorCard.classList.add("d-none");

        const trackingId = document.getElementById("trackingId").value.trim().toUpperCase();

        try {
            const response = await fetch(`/api/incidents/track/${trackingId}`);

            if (response.ok) {
                const incident = await response.json();

                // Populate Data
                document.getElementById("resType").textContent = incident.type;
                document.getElementById("resLocation").textContent = incident.locationName;
                document.getElementById("resSeverity").textContent = `${incident.severity} / 5`;
                document.getElementById("resTime").textContent = new Date(incident.timestamp).toLocaleString();

                const statusBadge = document.getElementById("resStatus");
                statusBadge.textContent = incident.status;

                // Color code status
                if (incident.status === "Reported") statusBadge.className = "badge bg-secondary fs-6 p-2 status-badge";
                else if (incident.status === "Investigating") statusBadge.className = "badge bg-warning text-dark fs-6 p-2 status-badge";
                else if (incident.status === "Team Dispatched") statusBadge.className = "badge bg-primary fs-6 p-2 status-badge pulse";
                else if (incident.status === "Resolved") statusBadge.className = "badge bg-success fs-6 p-2 status-badge";

                resultCard.classList.remove("d-none");
            } else {
                errorCard.classList.remove("d-none");
            }
        } catch (error) {
            console.error(error);
            errorCard.classList.remove("d-none");
        }
    });
});
