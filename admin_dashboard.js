
document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    const STORAGE = {
        accounts: "gpbdAccounts",
        requests: "gpbdPatientRequests",
        donations: "gpbdDonationRecords",
        activities: "gpbdAdminActivities",
        profile: "gpbdAdminProfile",
        notifications: "gpbdAdminNotifications",
        preferences: "gpbdAdminPreferences"
    };

    function readData(key, fallback = []) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch {
            return fallback;
        }
    }

    function saveData(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return escapeHTML(value);
        }

        const preferences = readData(STORAGE.preferences, {});
        const format = preferences.dateFormat || "MM/DD/YYYY";

        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const year = date.getFullYear();

        if (format === "DD/MM/YYYY") return `${day}/${month}/${year}`;
        if (format === "YYYY-MM-DD") return `${year}-${month}-${day}`;

        return `${month}/${day}/${year}`;
    }

    // ADMIN PROFILE

    let savedProfile = readData(STORAGE.profile, {});

    let adminName =
        localStorage.getItem("adminName") ||
        savedProfile.name ||
        "Administrator";

    let adminEmail =
        localStorage.getItem("adminEmail") ||
        savedProfile.email ||
        "";

    let adminContact = savedProfile.contact || "";
    let adminImage = savedProfile.image || "";

    function updateImageDisplay() {
        const images = [
            $("topbarProfileImage"),
            $("settingsProfileImage")
        ];

        const initials = [
            $("topbarAvatarInitial"),
            $("settingsAvatarInitial")
        ];

        images.forEach(img => {
            if (!img) return;

            if (adminImage) {
                img.src = adminImage;
                img.style.display = "block";
            } else {
                img.removeAttribute("src");
                img.style.display = "none";
            }
        });

        initials.forEach(initial => {
            if (initial) {
                initial.style.display = adminImage ? "none" : "block";
                initial.textContent = adminName.charAt(0).toUpperCase();
            }
        });
    }

    function updateAdminDisplay(name, email) {
        adminName = name;
        adminEmail = email;

        $("adminName").textContent = name;
        $("settingsPreviewName").textContent = name;
        $("securityEmail").textContent = email || "Not available";

        updateImageDisplay();
    }

    updateAdminDisplay(adminName, adminEmail);

    $("settingsName").value = adminName;
    $("settingsEmail").value = adminEmail;
    $("settingsContact").value = adminContact;

    // NAVIGATION

    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll(".dashboard-section");
    const sidebar = $("sidebar");

    function openSection(sectionId) {
        sections.forEach(section => {
            section.classList.toggle("active", section.id === sectionId);
        });

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionId
            );
        });

        const activeLink = document.querySelector(
            `.nav-link[data-section="${sectionId}"]`
        );

        $("pageTitle").textContent = activeLink
            ? activeLink.textContent.trim()
            : "Dashboard Overview";

        sidebar.classList.remove("open");
    }

    navLinks.forEach(link => {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            openSection(this.dataset.section);
        });
    });

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", function () {
            openSection(this.dataset.go);
        });
    });

    $("menuToggle").addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    // SETTINGS TABS

    const settingsTabs = document.querySelectorAll(".settings-tab");
    const settingsPanels = document.querySelectorAll(".settings-panel");

    settingsTabs.forEach(tab => {
        tab.addEventListener("click", function () {
            const target = this.dataset.tab;

            settingsTabs.forEach(item => item.classList.remove("active"));
            settingsPanels.forEach(panel => panel.classList.remove("active"));

            this.classList.add("active");

            const selectedPanel = $(target);

            if (selectedPanel) {
                selectedPanel.classList.add("active");
            }
        });
    });

    // ACTIVITY LOGS

    function addActivity(message) {
        const activities = readData(STORAGE.activities);

        activities.unshift({
            message,
            date: new Date().toISOString()
        });

        saveData(STORAGE.activities, activities.slice(0, 100));
        renderActivities();
    }

    function renderActivities() {
        const activities = readData(STORAGE.activities);

        $("activityList").innerHTML = activities.length
            ? activities.map(activity => `
                <div class="activity-item">
                    <p>${escapeHTML(activity.message || "Activity recorded")}</p>
                    <small>${formatDate(activity.date)}</small>
                </div>
            `).join("")
            : `<p class="empty-row">No activities recorded.</p>`;
    }

    // USERS

    function getAccounts() {
        return readData(STORAGE.accounts);
    }

    function renderUsers() {
        const users = getAccounts().filter(account => {
            const role = String(account.role || "").toLowerCase();
            return role === "donor" || role === "patient";
        });

        $("usersTable").innerHTML = users.length
            ? users.map(user => `
                <tr>
                    <td>${escapeHTML(user.fullName || user.name || user.username || "—")}</td>
                    <td>${escapeHTML(user.email || "—")}</td>
                    <td>${escapeHTML(user.role || "—")}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="3" class="empty-row">No users available.</td></tr>`;

        $("totalUsers").textContent = users.length;
    }

    function renderDonors() {
        const donors = getAccounts().filter(account =>
            String(account.role || "").toLowerCase() === "donor"
        );

        $("donorsTable").innerHTML = donors.length
            ? donors.map(donor => `
                <tr>
                    <td>${escapeHTML(donor.fullName || donor.name || "—")}</td>
                    <td>${escapeHTML(donor.email || "—")}</td>
                    <td>${escapeHTML(donor.bloodType || donor.bloodGroup || "—")}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="3" class="empty-row">No donors available.</td></tr>`;

        $("totalDonors").textContent = donors.length;
    }

    function renderPatients() {
        const patients = getAccounts().filter(account =>
            String(account.role || "").toLowerCase() === "patient"
        );

        $("patientsTable").innerHTML = patients.length
            ? patients.map(patient => `
                <tr>
                    <td>${escapeHTML(patient.fullName || patient.name || "—")}</td>
                    <td>${escapeHTML(patient.email || "—")}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="2" class="empty-row">No patients available.</td></tr>`;

        $("totalPatients").textContent = patients.length;
    }

    // BLOOD REQUESTS

    function getRequests() {
        return readData(STORAGE.requests);
    }

    function getRequestStatus(request) {
        return String(request.status || "Pending");
    }

    function getPriority(request) {
        const value = request.priority || request.requestPriority || "Normal";
        return String(value).toLowerCase() === "urgent" ? "Urgent" : "Normal";
    }

    function priorityHTML(priority) {
        const className = priority.toLowerCase() === "urgent"
            ? "urgent"
            : "normal";

        return `<span class="priority-badge ${className}">${escapeHTML(priority)}</span>`;
    }

    function statusHTML(status) {
        const normalized = status.toLowerCase();

        let className = "pending";

        if (normalized === "approved") className = "approved";
        if (normalized === "rejected") className = "rejected";
        if (normalized === "completed") className = "completed";
        if (normalized === "cancelled") className = "cancelled";

        return `<span class="status-badge ${className}">${escapeHTML(status)}</span>`;
    }

    function renderRequests() {
        const requests = getRequests();

        $("totalRequests").textContent = requests.length;

        const rows = requests.map(request => {
            const id = request.requestId || request.id || "";
            const status = getRequestStatus(request);
            const priority = getPriority(request);

            const submittedBy =
                request.submittedBy ||
                (request.submittedByRole === "admin" ? "Admin" : "Patient");

            let actions = "—";

            if (status.toLowerCase() === "pending") {
                actions = `
                    <div class="action-buttons">
                        <button class="approve-button" data-action="Approved" data-id="${escapeHTML(id)}">Approve</button>
                        <button class="reject-button" data-action="Rejected" data-id="${escapeHTML(id)}">Reject</button>
                    </div>
                `;
            } else if (status.toLowerCase() === "approved") {
                actions = `
                    <div class="action-buttons">
                        <button class="complete-button" data-action="Completed" data-id="${escapeHTML(id)}">Complete</button>
                    </div>
                `;
            }

            return `
                <tr>
                    <td>${escapeHTML(id || "—")}</td>
                    <td>${escapeHTML(request.patientName || request.patientFullName || request.fullName || request.name || "—")}</td>
                    <td>${escapeHTML(request.bloodType || "—")}</td>
                    <td>${escapeHTML(request.units || request.unitsNeeded || "—")}</td>
                    <td>${escapeHTML(request.hospital || request.location || "—")}</td>
                    <td>${formatDate(request.dateNeeded)}</td>
                    <td>${priorityHTML(priority)}</td>
                    <td>${escapeHTML(submittedBy)}</td>
                    <td>${statusHTML(status)}</td>
                    <td>${actions}</td>
                </tr>
            `;
        });

        $("requestsTable").innerHTML = rows.length
            ? rows.join("")
            : `<tr><td colspan="10" class="empty-row">No blood requests available.</td></tr>`;

        const recent = [...requests].reverse().slice(0, 5);

        $("recentRequestsTable").innerHTML = recent.length
            ? recent.map(request => `
                <tr>
                    <td>${escapeHTML(request.requestId || request.id || "—")}</td>
                    <td>${escapeHTML(request.patientName || request.patientFullName || request.fullName || request.name || "—")}</td>
                    <td>${escapeHTML(request.bloodType || "—")}</td>
                    <td>${priorityHTML(getPriority(request))}</td>
                    <td>${formatDate(request.dateNeeded)}</td>
                    <td>${statusHTML(getRequestStatus(request))}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="6" class="empty-row">No requests available.</td></tr>`;
    }

    // CREATE REQUEST AS ADMIN

    $("adminRequestForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const patientName = $("patientName").value.trim();
        const bloodType = $("bloodType").value;
        const units = Number($("unitsNeeded").value);
        const hospital = $("hospital").value.trim();
        const dateNeeded = $("dateNeeded").value;
        const contactNumber = $("contactNumber").value.trim();
        const priority = $("requestPriority").value;
        const reason = $("requestReason").value.trim();

        if (!patientName || !bloodType || !units || units < 1 ||
            !hospital || !dateNeeded || !contactNumber || !priority) {
            alert("Please complete all required fields.");
            return;
        }

        const requests = getRequests();

        const newRequest = {
            requestId: "GPBD-REQ-" + Date.now(),
            patientName,
            bloodType,
            units,
            unitsNeeded: units,
            hospital,
            dateNeeded,
            contactNumber,
            priority,
            requestPriority: priority,
            reason,
            submittedBy: "Admin",
            submittedByRole: "admin",
            submittedByEmail: adminEmail,
            status: "Pending",
            requestDate: new Date().toISOString()
        };

        requests.push(newRequest);
        saveData(STORAGE.requests, requests);

        addActivity("Created a blood request for " + patientName + ".");
        this.reset();
        renderRequests();

        alert("Blood request successfully created!");
    });

    // REQUEST STATUS ACTIONS

    $("requestsTable").addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const requestId = button.dataset.id;
        const newStatus = button.dataset.action;

        const requests = getRequests();

        const index = requests.findIndex(request =>
            String(request.requestId || request.id || "") === requestId
        );

        if (index === -1) {
            alert("Request not found.");
            return;
        }

        requests[index].status = newStatus;
        requests[index].updatedAt = new Date().toISOString();

        saveData(STORAGE.requests, requests);

        addActivity("Updated request " + requestId + " to " + newStatus + ".");
        renderRequests();
    });

    // SEARCH

    $("requestSearch").addEventListener("input", function () {
        const search = this.value.toLowerCase();

        document.querySelectorAll("#requestsTable tr").forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(search)
                ? ""
                : "none";
        });
    });

    $("userSearch").addEventListener("input", function () {
        const search = this.value.toLowerCase();

        document.querySelectorAll("#usersTable tr").forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(search)
                ? ""
                : "none";
        });
    });

    // DONATION RECORDS

    function renderDonations() {
        const donations = readData(STORAGE.donations);

        $("donationsTable").innerHTML = donations.length
            ? donations.map(donation => `
                <tr>
                    <td>${escapeHTML(donation.donorName || donation.name || "—")}</td>
                    <td>${escapeHTML(donation.bloodType || "—")}</td>
                    <td>${formatDate(donation.donationDate || donation.date)}</td>
                    <td>${escapeHTML(donation.status || "Recorded")}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="4" class="empty-row">No donation records available.</td></tr>`;
    }

    // PROFILE PICTURE

    $("adminProfilePicture").addEventListener("change", function () {
        const file = this.files[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG, or WEBP image.");
            this.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Image must not exceed 2 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            adminImage = event.target.result;
            updateImageDisplay();
        };

        reader.onerror = function () {
            alert("Unable to read the selected image.");
        };

        reader.readAsDataURL(file);
    });

    // PROFILE SETTINGS

    $("profileSettingsForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const name = $("settingsName").value.trim();
        const email = $("settingsEmail").value.trim();
        const contact = $("settingsContact").value.trim();

        if (!name || !email) {
            alert("Please enter your name and email.");
            return;
        }

        const updatedProfile = {
            ...readData(STORAGE.profile, {}),
            name,
            email,
            contact,
            image: adminImage
        };

        try {
            saveData(STORAGE.profile, updatedProfile);
        } catch (error) {
            alert("Unable to save profile picture. Try using a smaller image.");
            return;
        }

        localStorage.setItem("adminName", name);
        localStorage.setItem("adminEmail", email);

        updateAdminDisplay(name, email);
        addActivity("Updated administrator profile.");

        $("profileMessage").textContent = "Profile saved successfully.";
        $("profileMessage").style.color = "#16834a";
    });

    // PASSWORD FORM

    $("passwordSettingsForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const currentPassword = $("currentPassword").value;
        const newPassword = $("newPassword").value;
        const confirmPassword = $("confirmPassword").value;

        if (!currentPassword || !newPassword || !confirmPassword) {
            alert("Please complete all password fields.");
            return;
        }

        if (newPassword.length < 8) {
            alert("Your new password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("New password and confirmation do not match.");
            return;
        }

        alert(
            "The password fields are valid, but your actual login password has not been changed. A secure backend is required."
        );

        this.reset();
    });

    // NOTIFICATION SETTINGS

    const defaultNotifications = {
        requests: true,
        donors: true,
        patients: true,
        updates: true
    };

    const notifications = {
        ...defaultNotifications,
        ...readData(STORAGE.notifications, {})
    };

    $("notifyRequests").checked = notifications.requests;
    $("notifyDonors").checked = notifications.donors;
    $("notifyPatients").checked = notifications.patients;
    $("notifyUpdates").checked = notifications.updates;

    $("notificationSettingsForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const updatedNotifications = {
            requests: $("notifyRequests").checked,
            donors: $("notifyDonors").checked,
            patients: $("notifyPatients").checked,
            updates: $("notifyUpdates").checked
        };

        saveData(STORAGE.notifications, updatedNotifications);
        addActivity("Updated notification preferences.");

        alert("Notification preferences saved.");
    });

    // SYSTEM PREFERENCES

    const preferences = readData(STORAGE.preferences, {
        dateFormat: "MM/DD/YYYY",
        dashboardView: "overview"
    });

    $("dateFormat").value = preferences.dateFormat || "MM/DD/YYYY";
    $("dashboardView").value = preferences.dashboardView || "overview";

    $("systemSettingsForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const updatedPreferences = {
            dateFormat: $("dateFormat").value,
            dashboardView: $("dashboardView").value
        };

        saveData(STORAGE.preferences, updatedPreferences);
        addActivity("Updated system preferences.");

        renderRequests();
        renderDonations();

        alert("System preferences saved successfully.");
    });

    // LOGOUT

    $("logoutButton").addEventListener("click", () => {
        $("logoutModal").classList.add("show");
    });

    $("cancelLogout").addEventListener("click", () => {
        $("logoutModal").classList.remove("show");
    });

    $("confirmLogout").addEventListener("click", () => {
        localStorage.removeItem("adminEmail");
        localStorage.removeItem("adminName");
        localStorage.removeItem(STORAGE.profile);

        window.location.href = "login.html";
    });

    $("logoutModal").addEventListener("click", function (event) {
        if (event.target === this) {
            this.classList.remove("show");
        }
    });

    // INITIAL LOAD

    renderUsers();
    renderDonors();
    renderPatients();
    renderRequests();
    renderDonations();
    renderActivities();

    const savedPreferences = readData(STORAGE.preferences, {});
    const defaultPage = savedPreferences.dashboardView || "overview";

    if ($(defaultPage)) {
        openSection(defaultPage);
    }

});
