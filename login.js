const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

// SHOW / HIDE PASSWORD
togglePassword.addEventListener("click", function () {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "Hide";
        togglePassword.setAttribute("aria-label", "Hide password");
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "Show";
        togglePassword.setAttribute("aria-label", "Show password");
    }
});

// LOGIN FORM
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const role = document.getElementById("role").value;
    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    loginMessage.style.color = "#b4232c";
    loginMessage.textContent = "";

    // CHECK EMPTY FIELDS
    if (!role || !email || !password) {
        loginMessage.textContent = "Please complete all fields.";
        return;
    }

    // CHECK EMAIL FORMAT
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        loginMessage.textContent = "Please enter a valid email address.";
        return;
    }

    // SELECT DASHBOARD BASED ON ROLE
    let dashboard = "";

    switch (role) {
        case "donor":
            dashboard = "donor_dashboard.html";
            break;

        case "patient":
            dashboard = "patient_dashboard.html";
            break;

        case "admin":
            dashboard = "admin_dashboard.html";
            break;

        default:
            loginMessage.textContent = "Please select a valid account role.";
            return;
    }

    loginMessage.style.color = "#16803c";
    loginMessage.textContent = "Redirecting to your selected portal...";

    setTimeout(function () {
        window.location.href = dashboard;
    }, 800);
});