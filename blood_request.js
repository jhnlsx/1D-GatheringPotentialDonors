
// BLOOD REQUEST FORM

const requestForm = document.getElementById("bloodRequestForm");
const formMessage = document.getElementById("formMessage");
const dateNeeded = document.getElementById("dateNeeded");

// Set minimum date to today
const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateNeeded.min = localToday;


// FORM SUBMISSION

requestForm.addEventListener("submit", function(event) {

    event.preventDefault();

    formMessage.className = "form-message";
    formMessage.textContent = "";

    // Check form validity
    if (!requestForm.checkValidity()) {

        requestForm.reportValidity();

        formMessage.textContent =
            "Please complete all required fields correctly.";

        formMessage.classList.add("error");

        return;
    }

    // Get form values
    const patientName =
        document.getElementById("patientName").value.trim();

    const bloodType =
        document.getElementById("bloodType").value;

    const hospital =
        document.getElementById("hospital").value.trim();

    // Display confirmation
    formMessage.textContent =
        "Demo submission successful! The request form for " +
        patientName + " (" + bloodType + ") at " + hospital +
        " has passed the frontend validation. It has not yet been saved.";

    formMessage.classList.add("success");

    // Clear form
    requestForm.reset();

    // Restore minimum date
    dateNeeded.min = localToday;

});


// AUTOMATIC FOOTER YEAR

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}
