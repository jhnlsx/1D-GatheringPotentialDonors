document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ELEMENTS AND STORAGE
    // =====================================

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const menuToggle = document.getElementById("menuToggle");

    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const sections = document.querySelectorAll(".dashboard-section");

    const requestForm = document.getElementById("bloodRequestForm");
    const profileForm = document.getElementById("profileForm");
    const logoutModal = document.getElementById("logoutModal");

    const STORAGE_KEY = "gpbdPatientRequests";
    const PROFILE_KEY = "gpbdPatientProfile";

    const currentEmail = localStorage.getItem("patientEmail") || "";
    const currentName = localStorage.getItem("patientName") || "";

    function readJSON(key, fallback) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return data === null ? fallback : data;
        } catch (error) {
            return fallback;
        }
    }

    function getRequests() {
        const data = readJSON(STORAGE_KEY, []);
        return Array.isArray(data) ? data : [];
    }

    function saveRequests(requests) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    }

    let profile = readJSON(PROFILE_KEY, {});

    // =====================================
    // PATIENT INFORMATION
    // =====================================

    function getPatient() {

        let accounts = readJSON("gpbdAccounts", []);

        if (!Array.isArray(accounts)) {
            accounts = [];
        }

        const account = accounts.find(function (item) {
            return item.email &&
                currentEmail &&
                item.email.toLowerCase() === currentEmail.toLowerCase();
        });

        return {
            name: profile.fullName ||
                profile.name ||
                (account && (account.fullName || account.name)) ||
                currentName || "Patient",

            email: profile.email ||
                (account && account.email) ||
                currentEmail,

            contact: profile.contactNumber ||
                profile.phone ||
                (account && account.contactNumber) || "",

            age: profile.age ||
                (account && account.age) || ""
        };
    }

    let patient = getPatient();

    function updatePatientDisplay() {

        const name = patient.name || "Patient";
        const initial = name.charAt(0).toUpperCase();

        document.getElementById("welcomeName").textContent = name;
        document.getElementById("sidebarName").textContent = name;
        document.getElementById("topbarName").textContent = name;

        document.getElementById("sidebarInitial").textContent = initial;
        document.getElementById("topbarInitial").textContent = initial;
    }

    updatePatientDisplay();

    // =====================================
    // NAVIGATION
    // =====================================

    const pageTitles = {
        overview: "Dashboard Overview",
        request: "Blood Request",
        "my-requests": "My Blood Requests",
        settings: "Settings"
    };

    function showSection(sectionId) {

        const selectedSection = document.getElementById(sectionId);

        if (!selectedSection) return;

        sections.forEach(function (section) {
            section.classList.remove("active");
        });

        selectedSection.classList.add("active");

        navLinks.forEach(function (link) {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionId
            );
        });

        document.getElementById("topbarTitle").textContent =
            pageTitles[sectionId] || "Dashboard";

        closeSidebar();

        if (sectionId === "request") {
            fillRequestForm();
        }

        if (sectionId === "settings") {
            fillProfileForm();
        }

        if (sectionId === "overview" || sectionId === "my-requests") {
            renderDashboard();
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    navLinks.forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showSection(link.dataset.section);
        });
    });

    document.querySelectorAll("[data-go]").forEach(function (button) {
        button.addEventListener("click", function () {
            showSection(button.dataset.go);
        });
    });

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    function closeSidebar() {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    }

    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("open");
        overlay.classList.toggle("show");
    });

    overlay.addEventListener("click", closeSidebar);

    // =====================================
    // FORM PREFILL
    // =====================================

    function fillRequestForm() {
        document.getElementById("patientName").value = patient.name;
        document.getElementById("patientEmail").value = patient.email;
        document.getElementById("contactNumber").value = patient.contact;
        document.getElementById("patientAge").value = patient.age;
    }

    function fillProfileForm() {
        document.getElementById("settingsName").value = patient.name;
        document.getElementById("settingsEmail").value = patient.email;
        document.getElementById("settingsContact").value = patient.contact;
        document.getElementById("settingsAge").value = patient.age;
    }

    fillRequestForm();

    // =====================================
    // DATE VALIDATION
    // =====================================

    const dateInput = document.getElementById("dateNeeded");

    const now = new Date();

    const today = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateInput.min = today;

    // =====================================
    // SUBMIT NEW BLOOD REQUEST
    // =====================================

    requestForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("patientName").value.trim();
        const email = document.getElementById("patientEmail").value.trim();
        const contact = document.getElementById("contactNumber").value.trim();
        const age = Number(document.getElementById("patientAge").value);
        const bloodType = document.getElementById("bloodType").value;
        const units = Number(document.getElementById("unitsNeeded").value);
        const hospital = document.getElementById("hospital").value.trim();
        const dateNeeded = dateInput.value;
        const reason = document.getElementById("requestReason").value.trim();

        const message = document.getElementById("formMessage");

        if (!name || !email || !contact || !age ||
            !bloodType || !units || !hospital ||
            !dateNeeded || !reason) {

            message.style.color = "#b4232c";
            message.textContent = "Please complete all required fields.";
            return;
        }

        if (!/^\d{10,13}$/.test(contact.replace(/[\s+-]/g, ""))) {
            message.style.color = "#b4232c";
            message.textContent = "Please enter a valid contact number.";
            return;
        }

        if (age < 1 || age > 120 || units < 1 || units > 20) {
            message.style.color = "#b4232c";
            message.textContent = "Please check the age and units entered.";
            return;
        }

        if (dateNeeded < today) {
            message.style.color = "#b4232c";
            message.textContent = "Please select a valid date.";
            return;
        }

        const requests = getRequests();

        const newRequest = {
            requestId: "GPBD-REQ-" + Date.now(),
            patientName: name,
            patientEmail: email,
            contactNumber: contact,
            patientAge: age,
            bloodType: bloodType,
            units: units,
            unitsNeeded: units,
            hospital: hospital,
            dateNeeded: dateNeeded,
            reason: reason,
            submittedBy: "Patient",
            submittedByRole: "patient",
            status: "Pending",
            requestDate: new Date().toISOString()
        };

        requests.push(newRequest);
        saveRequests(requests);

        message.style.color = "#16834a";
        message.textContent = "Blood request submitted successfully!";

        requestForm.reset();
        fillRequestForm();

        renderDashboard();
    });

    requestForm.addEventListener("reset", function () {
        document.getElementById("formMessage").textContent = "";
    });

    // =====================================
    // GET ONLY THIS PATIENT'S REQUESTS
    // =====================================

    function getMyRequests() {

        const requests = getRequests();
        const email = patient.email.toLowerCase();

        return requests.filter(function (request) {
            return request.patientEmail &&
                request.patientEmail.toLowerCase() === email;
        });
    }

    // =====================================
    // STATUS BADGE
    // =====================================

    function createStatus(statusText) {

        const badge = document.createElement("span");
        const status = statusText || "Pending";

        badge.className = "status " + status.toLowerCase();
        badge.textContent = status;

        return badge;
    }

    // =====================================
    // RECENT REQUESTS
    // =====================================

    function renderRecentRequests(requests) {

        const body = document.getElementById("recentRequestsBody");
        body.innerHTML = "";

        const recent = requests.slice(-5).reverse();

        if (recent.length === 0) {
            body.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        No requests available.
                    </td>
                </tr>
            `;
            return;
        }

        recent.forEach(function (request) {

            const row = document.createElement("tr");

            const values = [
                request.requestId || request.id || "N/A",
                request.bloodType || "N/A",
                request.units || request.unitsNeeded || "N/A",
                request.dateNeeded || "N/A"
            ];

            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            statusCell.appendChild(createStatus(request.status));
            row.appendChild(statusCell);

            body.appendChild(row);
        });
    }

    // =====================================
    // MY REQUESTS TABLE WITH ACTIONS
    // =====================================

    function renderAllRequests(requests) {

        const body = document.getElementById("allRequestsBody");
        body.innerHTML = "";

        if (requests.length === 0) {
            body.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        No blood requests submitted yet.
                    </td>
                </tr>
            `;
            return;
        }

        requests.slice().reverse().forEach(function (request) {

            const row = document.createElement("tr");

            const submitted = request.requestDate
                ? new Date(request.requestDate).toLocaleDateString()
                : "N/A";

            const values = [
                request.requestId || request.id || "N/A",
                request.bloodType || "N/A",
                request.units || request.unitsNeeded || "N/A",
                request.hospital || "N/A",
                request.dateNeeded || "N/A",
                submitted
            ];

            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            statusCell.appendChild(createStatus(request.status));
            row.appendChild(statusCell);

            // ACTION BUTTONS
            const actionCell = document.createElement("td");
            const actionContainer = document.createElement("div");

            actionContainer.className = "action-buttons";

            const status = (request.status || "Pending").toLowerCase();

            if (status === "pending") {

                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "edit-btn";
                editButton.textContent = "Edit";

                editButton.addEventListener("click", function () {
                    editRequest(request);
                });

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "delete-btn";
                deleteButton.textContent = "Delete";

                deleteButton.addEventListener("click", function () {
                    deleteRequest(request);
                });

                actionContainer.appendChild(editButton);
                actionContainer.appendChild(deleteButton);

            } else {

                const note = document.createElement("span");
                note.className = "disabled-action";
                note.textContent = "Unavailable";

                actionContainer.appendChild(note);
            }

            actionCell.appendChild(actionContainer);
            row.appendChild(actionCell);

            body.appendChild(row);
        });
    }

    // =====================================
    // EDIT REQUEST
    // =====================================

    function editRequest(selectedRequest) {

        const status = (selectedRequest.status || "Pending").toLowerCase();

        if (status !== "pending") {
            alert("Only pending requests can be edited.");
            return;
        }

        const requests = getRequests();

        const index = requests.findIndex(function (request) {
            return request.requestId === selectedRequest.requestId ||
                request.id === selectedRequest.id;
        });

        if (index === -1) {
            alert("Request could not be found.");
            return;
        }

        const current = requests[index];

        const newBloodType = prompt(
            "Enter blood type (A+, A-, B+, B-, AB+, AB-, O+, O-):",
            current.bloodType || ""
        );

        if (newBloodType === null) return;

        const allowedTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

        if (!allowedTypes.includes(newBloodType.trim().toUpperCase())) {
            alert("Please enter a valid blood type.");
            return;
        }

        const newUnits = prompt(
            "Enter number of units needed:",
            current.units || current.unitsNeeded || 1
        );

        if (newUnits === null) return;

        const units = Number(newUnits);

        if (!Number.isInteger(units) || units < 1 || units > 20) {
            alert("Please enter a valid number of units (1 to 20).");
            return;
        }

        const newHospital = prompt(
            "Enter hospital / medical facility:",
            current.hospital || ""
        );

        if (newHospital === null) return;

        if (!newHospital.trim()) {
            alert("Hospital name is required.");
            return;
        }

        const newDate = prompt(
            "Enter date needed (YYYY-MM-DD):",
            current.dateNeeded || ""
        );

        if (newDate === null) return;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || newDate < today) {
            alert("Please enter a valid date that is not in the past.");
            return;
        }

        const newContact = prompt(
            "Enter contact number:",
            current.contactNumber || ""
        );

        if (newContact === null) return;

        if (!/^\d{10,13}$/.test(newContact.replace(/[\s+-]/g, ""))) {
            alert("Please enter a valid contact number.");
            return;
        }

        const newReason = prompt(
            "Enter reason for request:",
            current.reason || ""
        );

        if (newReason === null) return;

        if (!newReason.trim()) {
            alert("Reason for request is required.");
            return;
        }

        // UPDATE EXISTING REQUEST
        requests[index] = {
            ...current,
            bloodType: newBloodType.trim().toUpperCase(),
            units: units,
            unitsNeeded: units,
            hospital: newHospital.trim(),
            dateNeeded: newDate,
            contactNumber: newContact.trim(),
            reason: newReason.trim(),
            lastUpdated: new Date().toISOString()
        };

        saveRequests(requests);

        renderDashboard();

        document.getElementById("requestActionMessage").style.color = "#16834a";
        document.getElementById("requestActionMessage").textContent =
            "Your blood request has been updated successfully.";

        alert("Your request has been updated successfully.");
    }

    // =====================================
    // DELETE REQUEST
    // =====================================

    function deleteRequest(selectedRequest) {

        const status = (selectedRequest.status || "Pending").toLowerCase();

        if (status !== "pending") {
            alert("Only pending requests can be deleted.");
            return;
        }

        const confirmed = confirm(
            "Are you sure you want to delete this blood request? This action cannot be undone."
        );

        if (!confirmed) return;

        const requests = getRequests();

        const index = requests.findIndex(function (request) {
            return request.requestId === selectedRequest.requestId ||
                request.id === selectedRequest.id;
        });

        if (index === -1) {
            alert("Request could not be found.");
            return;
        }

        // CHECK THAT IT BELONGS TO THE CURRENT PATIENT
        if (
            !requests[index].patientEmail ||
            requests[index].patientEmail.toLowerCase() !== patient.email.toLowerCase()
        ) {
            alert("You can only delete your own requests.");
            return;
        }

        requests.splice(index, 1);
        saveRequests(requests);

        renderDashboard();

        document.getElementById("requestActionMessage").style.color = "#16834a";
        document.getElementById("requestActionMessage").textContent =
            "Your blood request has been deleted.";

        alert("Blood request deleted successfully.");
    }

    // =====================================
    // DASHBOARD COUNTERS
    // =====================================

    function renderDashboard() {

        const requests = getMyRequests();

        const pending = requests.filter(function (request) {
            return (request.status || "Pending").toLowerCase() === "pending";
        }).length;

        const approved = requests.filter(function (request) {
            return (request.status || "").toLowerCase() === "approved";
        }).length;

        const completed = requests.filter(function (request) {
            return (request.status || "").toLowerCase() === "completed";
        }).length;

        document.getElementById("totalRequests").textContent = requests.length;
        document.getElementById("pendingRequests").textContent = pending;
        document.getElementById("approvedRequests").textContent = approved;
        document.getElementById("completedRequests").textContent = completed;

        renderRecentRequests(requests);
        renderAllRequests(requests);
    }

    renderDashboard();

    // =====================================
    // PROFILE SETTINGS
    // =====================================

    profileForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document.getElementById("settingsName").value.trim();
        const email = document.getElementById("settingsEmail").value.trim();
        const contact = document.getElementById("settingsContact").value.trim();
        const age = document.getElementById("settingsAge").value;

        const message = document.getElementById("profileMessage");

        if (!name || !email) {
            message.style.color = "#b4232c";
            message.textContent = "Please enter your name and email.";
            return;
        }

        const oldEmail = patient.email;

        patient = {
            name: name,
            email: email,
            contact: contact,
            age: age
        };

        profile = {
            ...profile,
            fullName: name,
            name: name,
            email: email,
            contactNumber: contact,
            age: age
        };

        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        localStorage.setItem("patientName", name);
        localStorage.setItem("patientEmail", email);

        // Update this patient's saved requests if email changes
        if (oldEmail.toLowerCase() !== email.toLowerCase()) {

            const requests = getRequests();

            requests.forEach(function (request) {
                if (
                    request.patientEmail &&
                    request.patientEmail.toLowerCase() === oldEmail.toLowerCase()
                ) {
                    request.patientEmail = email;
                }
            });

            saveRequests(requests);
        }

        updatePatientDisplay();
        fillRequestForm();

        message.style.color = "#16834a";
        message.textContent = "Profile updated successfully.";

        renderDashboard();
    });

    // =====================================
    // LOGOUT
    // =====================================

    document.getElementById("logoutButton").addEventListener("click", function (event) {
        event.preventDefault();
        logoutModal.classList.add("show");
    });

    document.getElementById("cancelLogout").addEventListener("click", function () {
        logoutModal.classList.remove("show");
    });

    document.getElementById("confirmLogout").addEventListener("click", function () {
        localStorage.removeItem("patientEmail");
        localStorage.removeItem("patientName");
        window.location.href = "login.html";
    });

    logoutModal.addEventListener("click", function (event) {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }
    });

});