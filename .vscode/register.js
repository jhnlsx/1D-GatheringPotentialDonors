
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const role = document.getElementById("role").value;
    const contact = document.getElementById("contact").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!firstName || !lastName || !role || !contact || !email ||
        !password || !confirmPassword) {
        message.style.color = "#c51e2b";
        message.textContent = "Please complete all fields.";
        return;
    }

    if (password.length < 8) {
        message.style.color = "#c51e2b";
        message.textContent = "Password must be at least 8 characters.";
        return;
    }

    if (password !== confirmPassword) {
        message.style.color = "#c51e2b";
        message.textContent = "Passwords do not match.";
        return;
    }

    message.style.color = "#c51e2b";
    message.textContent =
        "Registration is currently a demo. Database connection is required.";

});
