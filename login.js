
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const role = document.getElementById("role").value;
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!role || !email || !password) {
        message.textContent = "Please complete all fields.";
        return;
    }

    let dashboard = "";

    if (role === "patient") {
        dashboard = "patient_dashboard.html";
    } else if (role === "donor") {
        dashboard = "donor_dashboard.html";
    } else if (role === "admin") {
        dashboard = "admin_dashboard.html";
    }

    message.style.color = "#c51e2b";
    message.textContent = "Demo login only. Redirecting...";

    setTimeout(function() {
        window.location.href = dashboard;
    }, 800);
});

document.getElementById("forgotPassword")
    .addEventListener("click", function(event) {
        event.preventDefault();
        alert("Password recovery will be available after backend integration.");
    });
