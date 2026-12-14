
/* =====================================
   GPBD - BLOOD REQUEST JAVASCRIPT
===================================== */

// 1. MOBILE SIDEBAR
const sidebar = document.getElementById("patientSidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", function () {
        sidebar.classList.toggle("show");
    });
}

// 2. CLOSE SIDEBAR WHEN CLICKING MENU
const menuLinks = document.querySelectorAll(".menu-link");

menuLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        sidebar?.classList.remove("show");
    });
});

// 3. AUTOMATIC CURRENT DATE
const currentDate = document.getElementById("currentDate");

if (currentDate) {
    currentDate.textContent = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

// 4. AUTOMATIC CURRENT YEAR
const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// 5. PREVENT SELECTING PAST DATES
const dateNeeded = document.getElementById("dateNeeded");

if (dateNeeded) {
    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateNeeded.min = localToday;
}

// 6. BLOOD REQUEST FORM VALIDATION
const requestForm = document.getElementById("bloodRequestForm");

if (requestForm) {
    requestForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!requestForm.checkValidity()) {
            requestForm.reportValidity();
            return;
        }

        const patientName =
            document.getElementById("patientName").value.trim();

        const bloodType =
            document.getElementById("bloodType").value;

        const units =
            document.getElementById("units").value;

        const hospital =
            document.getElementById("hospital").value.trim();

        // DEMO CONFIRMATION
        const confirmation = confirm(
            "Please confirm your blood request:\n\n" +
            "Patient: " + patientName + "\n" +
            "Blood Type: " + bloodType + "\n" +
            "Units Needed: " + units + "\n" +
            "Hospital: " + hospital + "\n\n" +
            "Do you want to submit this request?"
        );

        if (confirmation) {
            alert(
                "Blood request completed!\n\n" +
                "This is a frontend prototype. " +
                "Your request has not yet been saved to the database."
            );

            requestForm.reset();
        }
    });
}
