document.addEventListener("DOMContentLoaded", () => {
    const severityInput = document.getElementById("severity");
    const severityValue = document.getElementById("severityValue");
    const form = document.getElementById("incidentForm");
    const successMessage = document.getElementById("successMessage");
    const trackingIdDisplay = document.getElementById("trackingIdDisplay");

    // Update severity number dynamically
    severityInput.addEventListener("input", (e) => {
        severityValue.textContent = e.target.value;

        // Change color based on severity
        if (e.target.value >= 4) severityValue.className = "text-center fw-bold text-danger";
        else if (e.target.value == 3) severityValue.className = "text-center fw-bold text-warning";
        else severityValue.className = "text-center fw-bold text-success";
    });

    // Handle Form Submission
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const data = {
            type: document.getElementById("type").value,
            locationName: document.getElementById("locationName").value,
            lat: parseFloat(document.getElementById("lat").value),
            lng: parseFloat(document.getElementById("lng").value),
            severity: parseInt(document.getElementById("severity").value),
            peopleAffected: parseInt(document.getElementById("peopleAffected").value),
            description: document.getElementById("description").value
        };

        try {
            const response = await fetch("/api/incidents", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const result = await response.json();
                // Show success
                form.reset();
                severityValue.textContent = "3";
                successMessage.classList.remove("d-none");
                trackingIdDisplay.textContent = result.trackingId;
            } else {
                alert("Failed to report incident. Please try again.");
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            alert("Network error. Could not connect to the server.");
        }
    });
});
