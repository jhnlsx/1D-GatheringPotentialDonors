
// ========================================
// GPBD - DONOR DASHBOARD JAVASCRIPT
// ========================================

// SIDEBAR TOGGLE
const sidebarToggle = document.getElementById("sidebarToggle");
const donorSidebar = document.getElementById("donorSidebar");

if (sidebarToggle && donorSidebar) {
    sidebarToggle.addEventListener("click", function () {
        donorSidebar.classList.toggle("show");
    });
}

// CLOSE SIDEBAR WHEN MENU LINK IS CLICKED
const donorNavLinks = document.querySelectorAll(".donor-nav-link");

donorNavLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        donorNavLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

        if (donorSidebar) {
            donorSidebar.classList.remove("show");
        }
    });
});

// AUTOMATIC CURRENT DATE
const currentDate = document.getElementById("currentDate");

if (currentDate) {
    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

// AUTOMATIC COPYRIGHT YEAR
const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// DONATION AVAILABILITY SWITCH
const availabilityToggle = document.getElementById("availabilityToggle");
const availabilityTitle = document.getElementById("availabilityTitle");
const availabilityDescription = document.getElementById("availabilityDescription");
const availabilityCaption = document.getElementById("availabilityCaption");

if (availabilityToggle) {
    availabilityToggle.addEventListener("change", function () {

        if (availabilityToggle.checked) {
            availabilityTitle.textContent = "Available for Contact";

            availabilityDescription.textContent =
                "You have indicated that you may be contacted about donation opportunities.";

            availabilityCaption.textContent =
                "Contact preference: Available";

            availabilityCaption.style.color = "#198754";

        } else {
            availabilityTitle.textContent = "Not Available for Contact";

            availabilityDescription.textContent =
                "You have indicated that you do not wish to receive donation opportunity contacts for now.";

            availabilityCaption.textContent =
                "Contact preference: Unavailable";

            availabilityCaption.style.color = "#c51e2b";
        }

    });
}

// DONATION OPPORTUNITY DETAILS
const opportunityButtons = document.querySelectorAll("[data-event]");

opportunityButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        const eventName = button.getAttribute("data-event");

        alert(
            "EVENT: " + eventName +
            "\n\nThis is a sample announcement in the GPBD prototype." +
            "\n\nPlease contact the event organizer for verified details."
        );

    });
});

// ACCOUNT SETTINGS BUTTON
const settingsButton = document.getElementById("settingsButton");

if (settingsButton) {
    settingsButton.addEventListener("click", function () {
        alert(
            "Account Settings\n\n" +
            "This feature is currently a prototype. " +
            "Account editing will be available after the PHP and MySQL integration."
        );
    });
}
