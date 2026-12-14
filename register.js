
document.addEventListener("DOMContentLoaded", function () {
    const registerForm = document.getElementById("registerForm");
    const registerMessage = document.getElementById("registerMessage");

    if (!registerForm) {
        console.error("Registration form was not found.");
        return;
    }

    function showMessage(message, type) {
        if (!registerMessage) return;

        registerMessage.textContent = message;
        registerMessage.className = "form-message " + type;
    }

    function getAccounts() {
        try {
            const savedAccounts = localStorage.getItem("gpbdAccounts");

            if (!savedAccounts) return [];

            const accounts = JSON.parse(savedAccounts);

            return Array.isArray(accounts) ? accounts : [];
        } catch (error) {
            throw new Error("Unable to read saved accounts.");
        }
    }

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const role = document.getElementById("role")?.value.trim();
        const fullName = document.getElementById("fullName")?.value.trim();
        const birthdate = document.getElementById("birthdate")?.value;
        const gender = document.getElementById("gender")?.value;
        const email = document.getElementById("email")?.value.trim().toLowerCase();
        const phone = document.getElementById("phone")?.value.trim();
        const address = document.getElementById("address")?.value.trim();
        const password = document.getElementById("password")?.value;
        const confirmPassword = document.getElementById("confirmPassword")?.value;
        const terms = document.getElementById("terms")?.checked;

        // Required fields
        if (
            !role || !fullName || !birthdate || !gender ||
            !email || !phone || !address || !password ||
            !confirmPassword
        ) {
            showMessage("Please complete all required fields.", "error");
            return;
        }

        // Public registration roles
        if (role !== "donor" && role !== "patient") {
            showMessage(
                "Invalid account type. Please select Donor or Blood Requester.",
                "error"
            );
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            showMessage("Please enter a valid email address.", "error");
            return;
        }

        // Philippine mobile number validation
        const phonePattern = /^09\d{9}$/;

        if (!phonePattern.test(phone)) {
            showMessage(
                "Please enter a valid 11-digit mobile number starting with 09.",
                "error"
            );
            return;
        }

        // Password validation
        if (password.length < 8) {
            showMessage(
                "Password must contain at least 8 characters.",
                "error"
            );
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Passwords do not match.", "error");
            return;
        }

        // Terms and Conditions
        if (!terms) {
            showMessage(
                "Please agree to the Terms and Conditions.",
                "error"
            );
            return;
        }

        // Read existing accounts
        let accounts = [];

        try {
            accounts = getAccounts();
        } catch (error) {
            showMessage(
                "Unable to read saved accounts. Please try again.",
                "error"
            );
            return;
        }

        // Prevent duplicate email addresses
        const emailExists = accounts.some(function (account) {
            return (
                typeof account.email === "string" &&
                account.email.toLowerCase() === email
            );
        });

        if (emailExists) {
            showMessage(
                "This email is already registered. Please use another email.",
                "error"
            );
            return;
        }

        // Create new account profile
        const newAccount = {
            id: "GPBD-" + Date.now(),
            role: role,
            fullName: fullName,
            birthdate: birthdate,
            gender: gender,
            email: email,
            phone: phone,
            address: address,
            createdAt: new Date().toISOString()
        };

        // Save account
        try {
            accounts.push(newAccount);

            localStorage.setItem(
                "gpbdAccounts",
                JSON.stringify(accounts)
            );

            // Save the selected user's display name
            if (role === "donor") {
                localStorage.setItem("donorName", fullName);
            }

            if (role === "patient") {
                localStorage.setItem("patientName", fullName);
            }

            showMessage(
                "Registration successful! Your profile has been saved. Please proceed to the login page.",
                "success"
            );

            registerForm.reset();

        } catch (error) {
            showMessage(
                "Unable to save registration. Browser storage may be unavailable or full.",
                "error"
            );
        }
    });
});
