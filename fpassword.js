
const forgotForm = document.getElementById("forgotForm");
const emailInput = document.getElementById("email");
const forgotMessage = document.getElementById("forgotMessage");
const submitButton = document.getElementById("submitButton");

forgotForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = emailInput.value.trim();

    forgotMessage.textContent = "";
    forgotMessage.className = "message";

    if (email === "") {
        showMessage("Please enter your email address.", "error");
        return;
    }

    if (!emailInput.checkValidity()) {
        showMessage("Please enter a valid email address.", "error");
        return;
    }

    showMessage(
        "Your email format is valid. Password recovery requires the system backend to verify your account and send a secure recovery link.",
        "success"
    );

    submitButton.textContent = "Request Checked";
    submitButton.disabled = true;
});

function showMessage(message, type) {
    forgotMessage.textContent = message;
    forgotMessage.className = "message " + type;
}
