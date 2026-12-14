
document.addEventListener("DOMContentLoaded", () => {
    // SHOW / HIDE PASSWORD
    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");

    if (passwordInput && togglePassword) {
        togglePassword.addEventListener("click", () => {
            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";
            togglePassword.textContent = isPassword ? "Hide" : "Show";

            togglePassword.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );
        });
    }

    // LOGIN FORM
    const loginForm = document.getElementById("loginForm");
    const loginMessage = document.getElementById("loginMessage");

    if (!loginForm || !loginMessage) return;

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = document.getElementById("email")?.value
            .trim()
            .toLowerCase();

        const password = passwordInput?.value;
        const role = document.getElementById("role")?.value;

        function showMessage(message, type = "error") {
            loginMessage.textContent = message;
            loginMessage.className = "form-message " + type;
        }

        // VALIDATION
        if (!email || !password || !role) {
            showMessage("Please complete all required fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage("Please enter a valid email address.");
            return;
        }

        // READ REGISTERED ACCOUNTS
        let accounts = [];

        try {
            accounts = JSON.parse(
                localStorage.getItem("gpbdAccounts")
            ) || [];
        } catch (error) {
            showMessage("Unable to read registered accounts.");
            return;
        }

        // CHECK ACCOUNT
        const account = accounts.find((user) => {
            return user.email === email && user.role === role;
        });

        if (!account) {
            showMessage(
                "Account not found. Please check your email and selected account type."
            );
            return;
        }

        // PASSWORD VERIFICATION IS NOT AVAILABLE YET
        // Registration currently does not store passwords.
        showMessage(
            "Your account was found, but password verification is not available yet. A secure authentication backend is still needed.",
            "error"
        );
    });
});
