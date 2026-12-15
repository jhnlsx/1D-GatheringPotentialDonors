
document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);

    const STORAGE = {
        requests: "gpbdPatientRequests",
        accounts: "gpbdAccounts",
        profile: "gpbdPatientProfile"
    };

    const getJSON = (key, fallback) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };

    const saveJSON = (key, value) =>
        localStorage.setItem(key, JSON.stringify(value));

    const currentEmail = (
        localStorage.getItem("patientEmail") ||
        localStorage.getItem("userEmail") ||
        ""
    ).toLowerCase();

    const accounts = getJSON(STORAGE.accounts, []);
    const account = accounts.find(item =>
        String(item.email || "").toLowerCase() === currentEmail
    ) || {};

    let profile = getJSON(STORAGE.profile, {});
    let currentUser = {
        name: localStorage.getItem("patientName") ||
              account.fullName || account.name || "Patient",
        email: currentEmail || account.email || "",
        birthdate: account.birthdate || "",
        gender: account.gender || "",
        phone: account.phone || account.contactNumber || "",
        address: account.address || "",
        createdAt: account.createdAt || "",
        picture: profile.picture || account.profilePicture || ""
    };

    if (profile.email && profile.email.toLowerCase() === currentEmail) {
        currentUser = { ...currentUser, ...profile };
    }

    let selectedPicture = currentUser.picture || "";

    function getInitials(name) {
        const words = String(name || "Patient").trim().split(/\s+/);
        return words.length > 1
            ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
            : words[0].slice(0, 1).toUpperCase();
    }

    function setAvatar(element, name, picture) {
        if (!element) return;

        element.textContent = picture ? "" : getInitials(name);

        if (picture) {
            element.style.backgroundImage = `url("${picture}")`;
            element.style.backgroundColor = "transparent";
        } else {
            element.style.backgroundImage = "none";
            element.style.backgroundColor = "var(--primary-light)";
        }
    }

    function updateUserDisplay() {
        const name = currentUser.name || "Patient";

        if ($("sidebarPatientName")) $("sidebarPatientName").textContent = name;
        if ($("topbarPatientName")) $("topbarPatientName").textContent = name;
        if ($("welcomePatientName")) $("welcomePatientName").textContent = name;
        if ($("profilePatientName")) $("profilePatientName").textContent = name;

        setAvatar($("sidebarAvatar"), name, selectedPicture);
        setAvatar($("topbarAvatar"), name, selectedPicture);
        setAvatar($("profileAvatar"), name, selectedPicture);
        setAvatar($("editProfileAvatar"), name, selectedPicture);
    }

    // NAVIGATION
    function showSection(sectionId) {
        document.querySelectorAll(".dashboard-section").forEach(section => {
            section.classList.toggle("active", section.id === sectionId);
        });

        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionId
            );
        });

        $("sidebar")?.classList.remove("show");
        window.location.hash = sectionId;
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showSection(link.dataset.section);
        });
    });

    document.querySelectorAll("[data-go-section]").forEach(button => {
        button.addEventListener("click", () => {
            showSection(button.dataset.goSection);
        });
    });

    $("menuToggle")?.addEventListener("click", () => {
        $("sidebar")?.classList.toggle("show");
    });

    const initialSection = window.location.hash.replace("#", "");
    showSection(
        document.getElementById(initialSection)
            ? initialSection
            : "overview"
    );

    // REQUEST DATA
    function getRequests() {
        return getJSON(STORAGE.requests, []);
    }

    function isMyRequest(request) {
        const requestEmail = String(
            request.patientEmail || request.email || ""
        ).toLowerCase();

        return currentEmail
            ? requestEmail === currentEmail
            : request.patientName === currentUser.name;
    }

    function getMyRequests() {
        return getRequests().filter(isMyRequest);
    }

    function statusClass(status) {
        const value = String(status || "Pending").toLowerCase();

        if (value === "pending") return "status-pending";
        if (value === "approved") return "status-approved";
        if (value === "rejected") return "status-rejected";
        if (value === "completed") return "status-completed";

        return "status-default";
    }

    function priorityClass(priority) {
        return String(priority).toLowerCase() === "urgent"
            ? "priority-urgent"
            : "priority-normal";
    }

    function updateDashboard() {
        const requests = getMyRequests();

        $("totalRequests").textContent = requests.length;
        $("pendingRequests").textContent = requests.filter(
            item => (item.status || "Pending") === "Pending"
        ).length;
        $("approvedRequests").textContent = requests.filter(
            item => item.status === "Approved"
        ).length;

        renderOverviewRequests(requests);
        renderRequests();
    }

    function renderOverviewRequests(requests) {
        const tbody = $("overviewRequestsTableBody");
        if (!tbody) return;

        const latest = [...requests].reverse().slice(0, 5);

        if (!latest.length) {
            tbody.innerHTML =
                `<tr><td colspan="5" class="empty-table">No blood requests yet.</td></tr>`;
            return;
        }

        tbody.innerHTML = latest.map(item => `
            <tr>
                <td>${escapeHTML(item.patientName || "—")}</td>
                <td>${escapeHTML(item.bloodType || "—")}</td>
                <td>${escapeHTML(item.unitsNeeded || "—")}</td>
                <td><span class="priority-badge ${priorityClass(item.priority)}">${escapeHTML(item.priority || "Normal")}</span></td>
                <td><span class="status-badge ${statusClass(item.status)}">${escapeHTML(item.status || "Pending")}</span></td>
            </tr>
        `).join("");
    }

    function renderRequests() {
        const tbody = $("requestsTableBody");
        if (!tbody) return;

        const search = ($("requestSearch")?.value || "").toLowerCase();
        const status = $("requestStatusFilter")?.value || "";
        const priority = $("requestPriorityFilter")?.value || "";

        const filtered = getMyRequests().filter(item => {
            const matchesSearch =
                String(item.patientName || "").toLowerCase().includes(search) ||
                String(item.hospital || "").toLowerCase().includes(search);

            const matchesStatus = !status ||
                (item.status || "Pending") === status;

            const matchesPriority = !priority ||
                (item.priority || "Normal") === priority;

            return matchesSearch && matchesStatus && matchesPriority;
        });

        $("requestCount").textContent = filtered.length;

        if (!filtered.length) {
            tbody.innerHTML =
                `<tr><td colspan="7" class="empty-table">No matching blood requests found.</td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(item => `
            <tr>
                <td>${escapeHTML(item.patientName || "—")}</td>
                <td>${escapeHTML(item.bloodType || "—")}</td>
                <td>${escapeHTML(item.unitsNeeded || "—")}</td>
                <td>${escapeHTML(item.dateNeeded || "—")}</td>
                <td><span class="priority-badge ${priorityClass(item.priority)}">${escapeHTML(item.priority || "Normal")}</span></td>
                <td><span class="status-badge ${statusClass(item.status)}">${escapeHTML(item.status || "Pending")}</span></td>
                <td><button type="button" class="view-button" data-request-id="${escapeHTML(item.id)}">View Details</button></td>
            </tr>
        `).join("");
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

    // SUBMIT BLOOD REQUEST
    $("bloodRequestForm")?.addEventListener("submit", event => {
        event.preventDefault();

        if (!currentEmail) {
            showMessage(
                $("requestMessage"),
                "Your patient login session was not found. Please log in again.",
                "error"
            );
            return;
        }

        const request = {
            id: "REQ-" + Date.now(),
            requesterName: $("requesterName").value.trim(),
            contactNumber: $("contactNumber").value.trim(),
            patientName: $("patientFullName").value.trim(),
            bloodType: $("bloodType").value,
            unitsNeeded: $("unitsNeeded").value,
            dateNeeded: $("dateNeeded").value,
            hospital: $("hospital").value.trim(),
            location: $("location").value.trim(),
            priority: $("requestPriority").value,
            notes: $("requestNotes").value.trim(),
            patientEmail: currentEmail,
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        const requests = getRequests();
        requests.push(request);
        saveJSON(STORAGE.requests, requests);

        $("bloodRequestForm").reset();

        showMessage(
            $("requestMessage"),
            "Your blood request has been submitted successfully.",
            "success"
        );

        updateDashboard();
    });

    // REQUEST DETAILS
    function showRequestDetails(id) {
        const request = getMyRequests().find(
            item => String(item.id) === String(id)
        );

        if (!request) return;

        const details = [
            ["Requester", request.requesterName],
            ["Contact Number", request.contactNumber],
            ["Patient Name", request.patientName],
            ["Blood Type", request.bloodType],
            ["Units Needed", request.unitsNeeded],
            ["Date Needed", request.dateNeeded],
            ["Hospital", request.hospital],
            ["Location", request.location],
            ["Priority", request.priority],
            ["Status", request.status || "Pending"],
            ["Additional Notes", request.notes || "None"]
        ];

        $("requestDetails").innerHTML = details.map(([label, value]) => `
            <div class="detail-row">
                <strong>${escapeHTML(label)}:</strong>
                ${escapeHTML(value || "—")}
            </div>
        `).join("");

        $("requestModal").classList.add("show");
    }

    $("requestsTableBody")?.addEventListener("click", event => {
        const button = event.target.closest("[data-request-id]");
        if (button) showRequestDetails(button.dataset.requestId);
    });

    $("closeRequestModal")?.addEventListener("click", () => {
        $("requestModal").classList.remove("show");
    });

    $("closeRequestDetails")?.addEventListener("click", () => {
        $("requestModal").classList.remove("show");
    });

    $("requestModal")?.addEventListener("click", event => {
        if (event.target === $("requestModal")) {
            $("requestModal").classList.remove("show");
        }
    });

    // SEARCH AND FILTER
    ["requestSearch", "requestStatusFilter", "requestPriorityFilter"].forEach(id => {
        $(id)?.addEventListener("input", renderRequests);
        $(id)?.addEventListener("change", renderRequests);
    });

    $("refreshRequests")?.addEventListener("click", updateDashboard);

    // PROFILE
    function loadProfile() {
        $("profileFullName").textContent = currentUser.name || "—";
        $("profileBirthdate").textContent = currentUser.birthdate || "—";
        $("profileGender").textContent = currentUser.gender || "—";
        $("profileEmail").textContent = currentUser.email || "—";
        $("profilePhone").textContent = currentUser.phone || "—";
        $("profileAddress").textContent = currentUser.address || "—";
        $("profileCreatedAt").textContent = currentUser.createdAt
            ? new Date(currentUser.createdAt).toLocaleDateString()
            : "—";

        $("editFullName").value = currentUser.name || "";
        $("editBirthdate").value = currentUser.birthdate || "";
        $("editGender").value = currentUser.gender || "";
        $("editEmail").value = currentUser.email || "";
        $("editPhone").value = currentUser.phone || "";
        $("editAddress").value = currentUser.address || "";

        updateUserDisplay();
    }

    $("editProfileButton")?.addEventListener("click", () => {
        $("profileView").hidden = true;
        $("profileForm").hidden = false;
        $("profileMessage").className = "profile-message";
        $("profileMessage").textContent = "";
    });

    $("cancelProfileEdit")?.addEventListener("click", () => {
        $("profileForm").hidden = true;
        $("profileView").hidden = false;
        selectedPicture = currentUser.picture || "";
        loadProfile();
    });

    $("profilePicture")?.addEventListener("change", event => {
        const file = event.target.files[0];
        if (!file) return;

        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            showMessage($("profileMessage"), "Please select a JPG, PNG, or WEBP image.", "error");
            event.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showMessage($("profileMessage"), "The image must not exceed 2 MB.", "error");
            event.target.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            selectedPicture = reader.result;
            setAvatar($("editProfileAvatar"), currentUser.name, selectedPicture);
        };
        reader.readAsDataURL(file);
    });

    $("profileForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const updated = {
            ...currentUser,
            name: $("editFullName").value.trim(),
            birthdate: $("editBirthdate").value,
            gender: $("editGender").value,
            email: $("editEmail").value.trim(),
            phone: $("editPhone").value.trim(),
            address: $("editAddress").value.trim(),
            picture: selectedPicture
        };

        if (!updated.name || !updated.email) {
            showMessage($("profileMessage"), "Please complete the required fields.", "error");
            return;
        }

        // Update matching account record
        const latestAccounts = getJSON(STORAGE.accounts, []);
        const accountIndex = latestAccounts.findIndex(item =>
            String(item.email || "").toLowerCase() === currentEmail
        );

        if (accountIndex !== -1) {
            latestAccounts[accountIndex] = {
                ...latestAccounts[accountIndex],
                fullName: updated.name,
                name: updated.name,
                email: updated.email,
                birthdate: updated.birthdate,
                gender: updated.gender,
                phone: updated.phone,
                address: updated.address,
                profilePicture: updated.picture
            };
            saveJSON(STORAGE.accounts, latestAccounts);
        }

        currentUser = updated;
        saveJSON(STORAGE.profile, updated);

        localStorage.setItem("patientName", updated.name);
        localStorage.setItem("patientEmail", updated.email);

        $("profileForm").hidden = true;
        $("profileView").hidden = false;

        loadProfile();
        showMessage($("profileMessage"), "Profile updated successfully.", "success");
        $("profileMessage").className = "profile-message success";
    });

    function showMessage(element, message, type) {
        if (!element) return;
        element.textContent = message;
        element.className = `form-message ${type}`;
    }

    // LOGOUT
    $("logoutButton")?.addEventListener("click", () => {
        $("logoutModal").classList.add("show");
    });

    $("cancelLogout")?.addEventListener("click", () => {
        $("logoutModal").classList.remove("show");
    });

    $("confirmLogout")?.addEventListener("click", () => {
        localStorage.removeItem("patientEmail");
        localStorage.removeItem("patientName");
        window.location.href = "login.html";
    });

    $("logoutModal")?.addEventListener("click", event => {
        if (event.target === $("logoutModal")) {
            $("logoutModal").classList.remove("show");
        }
    });

    // INITIALIZE
    $("currentYear").textContent = new Date().getFullYear();

    const today = new Date().toISOString().split("T")[0];
    $("dateNeeded")?.setAttribute("min", today);

    loadProfile();
    updateDashboard();
});


// ========================================
// PATIENT ACCOUNT SETTINGS
// CHANGE PASSWORD FORM VALIDATION
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    const changePasswordForm =
        document.getElementById("changePasswordForm");

    if (!changePasswordForm) return;

    changePasswordForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const currentPassword =
            document.getElementById("currentPassword").value;

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmNewPassword =
            document.getElementById("confirmNewPassword").value;

        const passwordMessage =
            document.getElementById("passwordMessage");

        passwordMessage.textContent = "";
        passwordMessage.className = "form-message";

        if (newPassword.length < 10) {

            passwordMessage.textContent =
                "New password must contain at least 10 characters.";

            passwordMessage.classList.add("error");
            return;

        }

        if (newPassword !== confirmNewPassword) {

            passwordMessage.textContent =
                "New password and confirmation do not match.";

            passwordMessage.classList.add("error");
            return;

        }

        if (currentPassword === newPassword) {

            passwordMessage.textContent =
                "Your new password must be different from your current password.";

            passwordMessage.classList.add("error");
            return;

        }

        passwordMessage.textContent =
            "Form validated. Connect the PHP and MySQL backend to save your new password.";

        passwordMessage.classList.add("success");

    });

});
