
/* =========================================
   GPBD - DONOR SETTINGS JAVASCRIPT
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ELEMENTS
    // =====================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    const logoutButton = document.getElementById("logoutButton");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    const personalInfoForm = document.getElementById("personalInfoForm");
    const changePasswordForm = document.getElementById("changePasswordForm");
    const notificationForm = document.getElementById("notificationForm");

    const personalInfoMessage = document.getElementById("personalInfoMessage");
    const passwordMessage = document.getElementById("passwordMessage");
    const notificationMessage = document.getElementById("notificationMessage");

    const currentYear = document.getElementById("currentYear");

    // =====================================
    // LOCAL STORAGE KEYS
    // =====================================

    const ACCOUNTS_KEY = "gpbdAccounts";
    const DONOR_EMAIL_KEY = "donorEmail";
    const PROFILE_KEY = "gpbdDonorProfile";
    const NOTIFICATION_KEY = "gpbdDonorNotifications";

    // =====================================
    // CURRENT DONOR
    // =====================================

    let accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];

    let donorEmail = localStorage.getItem(DONOR_EMAIL_KEY);

    let currentDonor = accounts.find(function (account) {
        return (
            account.email &&
            donorEmail &&
            account.email.toLowerCase() === donorEmail.toLowerCase()
        );
    });

    // Fallback profile for frontend preview only
    let savedProfile = JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};

    // =====================================
    // GET DONOR INFORMATION
    // =====================================

    function getDonorName() {
        if (currentDonor) {
            return (
                currentDonor.fullName ||
                currentDonor.name ||
                savedProfile.fullName ||
                "Blood Donor"
            );
        }

        return savedProfile.fullName || "Blood Donor";
    }

    function getDonorEmail() {
        if (currentDonor && currentDonor.email) {
            return currentDonor.email;
        }

        return savedProfile.email || donorEmail || "";
    }

    function getDonorData() {
        return {
            fullName: getDonorName(),
            email: getDonorEmail(),
            phone: savedProfile.phone || (currentDonor && currentDonor.phone) || "",
            birthdate: savedProfile.birthdate || (currentDonor && currentDonor.birthdate) || "",
            gender: savedProfile.gender || (currentDonor && currentDonor.gender) || "",
            address: savedProfile.address || (currentDonor && currentDonor.address) || ""
        };
    }

    // =====================================
    // DISPLAY DONOR INFORMATION
    // =====================================

    function updateDonorDisplay() {

        const donor = getDonorData();

        const nameElements = [
            document.getElementById("sidebarDonorName"),
            document.getElementById("topbarDonorName"),
            document.getElementById("settingsDonorName")
        ];

        nameElements.forEach(function (element) {
            if (element) {
                element.textContent = donor.fullName;
            }
        });

        const avatarElements = [
            document.getElementById("sidebarAvatar"),
            document.getElementById("topbarAvatar"),
            document.getElementById("settingsAvatar")
        ];

        const initial = donor.fullName.charAt(0).toUpperCase() || "D";

        avatarElements.forEach(function (element) {
            if (element) {
                element.textContent = initial;
            }
        });
    }

    // =====================================
    // LOAD PERSONAL INFORMATION
    // =====================================

    function loadPersonalInformation() {

        const donor = getDonorData();

        document.getElementById("settingsFullName").value = donor.fullName;
        document.getElementById("settingsEmail").value = donor.email;
        document.getElementById("settingsPhone").value = donor.phone;
        document.getElementById("settingsBirthdate").value = donor.birthdate;
        document.getElementById("settingsGender").value = donor.gender;
        document.getElementById("settingsAddress").value = donor.address;
    }

    // =====================================
    // SAVE PERSONAL INFORMATION
    // =====================================

    if (personalInfoForm) {

        personalInfoForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const fullName = document.getElementById("settingsFullName").value.trim();
            const email = document.getElementById("settingsEmail").value.trim();
            const phone = document.getElementById("settingsPhone").value.trim();
            const birthdate = document.getElementById("settingsBirthdate").value;
            const gender = document.getElementById("settingsGender").value;
            const address = document.getElementById("settingsAddress").value.trim();

            if (!fullName || !email) {
                showMessage(
                    personalInfoMessage,
                    "Please complete your name and email address.",
                    "error"
                );
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                showMessage(
                    personalInfoMessage,
                    "Please enter a valid email address.",
                    "error"
                );
                return;
            }

            const duplicateEmail = accounts.some(function (account) {
                return (
                    account.email &&
                    account.email.toLowerCase() === email.toLowerCase() &&
                    (!currentDonor || account !== currentDonor)
                );
            });

            if (duplicateEmail) {
                showMessage(
                    personalInfoMessage,
                    "This email address is already registered.",
                    "error"
                );
                return;
            }

            const updatedProfile = {
                fullName: fullName,
                email: email,
                phone: phone,
                birthdate: birthdate,
                gender: gender,
                address: address
            };

            savedProfile = updatedProfile;

            localStorage.setItem(
                PROFILE_KEY,
                JSON.stringify(updatedProfile)
            );

            // Update matching account in the local prototype
            if (currentDonor) {

                currentDonor.fullName = fullName;
                currentDonor.name = fullName;
                currentDonor.email = email;
                currentDonor.phone = phone;
                currentDonor.birthdate = birthdate;
                currentDonor.gender = gender;
                currentDonor.address = address;

                localStorage.setItem(
                    ACCOUNTS_KEY,
                    JSON.stringify(accounts)
                );
            }

            // Update active donor email
            localStorage.setItem(DONOR_EMAIL_KEY, email);
            donorEmail = email;

            currentDonor = accounts.find(function (account) {
                return (
                    account.email &&
                    account.email.toLowerCase() === email.toLowerCase()
                );
            });

            updateDonorDisplay();

            showMessage(
                personalInfoMessage,
                "Personal information saved successfully.",
                "success"
            );
        });
    }

    // =====================================
    // CHANGE PASSWORD
    // =====================================

    if (changePasswordForm) {

        changePasswordForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const currentPassword = document.getElementById("currentPassword").value;
            const newPassword = document.getElementById("newPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (!currentPassword || !newPassword || !confirmPassword) {
                showMessage(
                    passwordMessage,
                    "Please complete all password fields.",
                    "error"
                );
                return;
            }

            if (!currentDonor) {
                showMessage(
                    passwordMessage,
                    "Your account record could not be found. Password changes are unavailable in this preview.",
                    "error"
                );
                return;
            }

            const storedPassword = currentDonor.password;

            if (!storedPassword || currentPassword !== storedPassword) {
                showMessage(
                    passwordMessage,
                    "Your current password does not match the account record.",
                    "error"
                );
                return;
            }

            if (newPassword.length < 8) {
                showMessage(
                    passwordMessage,
                    "Your new password must have at least 8 characters.",
                    "error"
                );
                return;
            }

            if (newPassword !== confirmPassword) {
                showMessage(
                    passwordMessage,
                    "New password and confirmation do not match.",
                    "error"
                );
                return;
            }

            showMessage(
                passwordMessage,
                "Password changes are not enabled in this frontend-only prototype. A secure backend is required.",
                "error"
            );
        });
    }

    // =====================================
    // LOAD NOTIFICATION PREFERENCES
    // =====================================

    function loadNotificationPreferences() {

        const defaults = {
            donationNotifications: true,
            accountNotifications: true,
            systemNotifications: true
        };

        const savedNotifications = JSON.parse(
            localStorage.getItem(NOTIFICATION_KEY)
        ) || defaults;

        document.getElementById("donationNotifications").checked =
            savedNotifications.donationNotifications;

        document.getElementById("accountNotifications").checked =
            savedNotifications.accountNotifications;

        document.getElementById("systemNotifications").checked =
            savedNotifications.systemNotifications;
    }

    // =====================================
    // SAVE NOTIFICATION PREFERENCES
    // =====================================

    if (notificationForm) {

        notificationForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const preferences = {
                donationNotifications: document.getElementById("donationNotifications").checked,
                accountNotifications: document.getElementById("accountNotifications").checked,
                systemNotifications: document.getElementById("systemNotifications").checked
            };

            localStorage.setItem(
                NOTIFICATION_KEY,
                JSON.stringify(preferences)
            );

            showMessage(
                notificationMessage,
                "Notification preferences saved successfully.",
                "success"
            );
        });
    }

    // =====================================
    // MESSAGE DISPLAY
    // =====================================

    function showMessage(element, message, type) {

        if (!element) return;

        element.textContent = message;
        element.className = "settings-message " + type;

        element.style.display = "block";
    }

    // =====================================
    // SIDEBAR MENU
    // =====================================

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("active");
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener("click", function (event) {

        if (
            sidebar &&
            menuToggle &&
            sidebar.classList.contains("active") &&
            !sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            sidebar.classList.remove("active");
        }
    });

    // =====================================
    // LOGOUT MODAL
    // =====================================

    if (logoutButton && logoutModal) {

        logoutButton.addEventListener("click", function () {
            logoutModal.classList.add("active");
        });
    }

    if (cancelLogout && logoutModal) {

        cancelLogout.addEventListener("click", function () {
            logoutModal.classList.remove("active");
        });
    }

    if (confirmLogout) {

        confirmLogout.addEventListener("click", function () {

            localStorage.removeItem(DONOR_EMAIL_KEY);
            localStorage.removeItem(PROFILE_KEY);

            window.location.href = "login.html";
        });
    }

    // Close modal when clicking outside
    if (logoutModal) {

        logoutModal.addEventListener("click", function (event) {

            if (event.target === logoutModal) {
                logoutModal.classList.remove("active");
            }
        });
    }

    // =====================================
    // CURRENT YEAR
    // =====================================

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // =====================================
    // INITIALIZE SETTINGS PAGE
    // =====================================

    updateDonorDisplay();
    loadPersonalInformation();
    loadNotificationPreferences();

});
