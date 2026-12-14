
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // STORAGE KEYS
    // =====================================

    const REQUESTS_KEY = "gpbd_blood_requests";
    const AVAILABILITY_KEY = "gpbd_donor_availability";

    // =====================================
    // ELEMENTS
    // =====================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll(".dashboard-section");

    const availabilityForm = document.getElementById("availabilityForm");
    const availabilityMessage = document.getElementById("availabilityMessage");

    const requestSearch = document.getElementById("requestSearch");
    const bloodTypeFilter = document.getElementById("bloodTypeFilter");
    const priorityFilter = document.getElementById("priorityFilter");
    const requestsContainer = document.getElementById("requestsContainer");

    const requestModal = document.getElementById("requestModal");
    const requestDetails = document.getElementById("requestDetails");

    const logoutModal = document.getElementById("logoutModal");

    // =====================================
    // GENERAL HELPERS
    // =====================================

    function getStorage(key, fallback) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return data === null ? fallback : data;
        } catch (error) {
            console.error("Storage error:", error);
            return fallback;
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    function firstValue(object, keys, fallback = "—") {
        for (const key of keys) {
            if (object && object[key] !== undefined &&
                object[key] !== null && object[key] !== "") {
                return object[key];
            }
        }
        return fallback;
    }

    function formatDate(value) {
        if (!value || value === "—") return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return String(value);

        return date.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    // =====================================
    // USER PROFILE
    // =====================================

    function getCurrentUser() {
        const possibleKeys = [
            "gpbd_current_user",
            "currentUser",
            "loggedInUser",
            "gpbd_logged_in_user",
            "userSession",
            "current_user"
        ];

        for (const key of possibleKeys) {
            const user = getStorage(key, null);

            if (user && typeof user === "object") {
                return user;
            }
        }

        return null;
    }

    const currentUser = getCurrentUser();

    function getUserName() {
        return firstValue(currentUser, [
            "fullName",
            "name",
            "fullname",
            "firstName"
        ], "Blood Donor");
    }

    function getInitial(name) {
        return String(name).trim().charAt(0).toUpperCase() || "D";
    }

    function updateProfile() {
        const name = getUserName();

        const profileName = document.getElementById("profileDonorName");
        const fullName = document.getElementById("profileFullName");

        document.getElementById("sidebarDonorName").textContent = name;
        document.getElementById("topbarDonorName").textContent = name;
        document.getElementById("welcomeDonorName").textContent = name;

        document.getElementById("sidebarAvatar").textContent = getInitial(name);
        document.getElementById("topbarAvatar").textContent = getInitial(name);
        document.getElementById("profileAvatar").textContent = getInitial(name);

        profileName.textContent = name;
        fullName.textContent = name;

        document.getElementById("profileBirthdate").textContent =
            firstValue(currentUser, ["birthdate", "birthDate", "dob"]);

        document.getElementById("profileGender").textContent =
            firstValue(currentUser, ["gender"]);

        document.getElementById("profileEmail").textContent =
            firstValue(currentUser, ["email", "emailAddress"]);

        document.getElementById("profilePhone").textContent =
            firstValue(currentUser, ["phone", "contactNumber", "mobile"]);

        document.getElementById("profileAddress").textContent =
            firstValue(currentUser, ["address", "completeAddress"]);

        document.getElementById("profileCreatedAt").textContent =
            formatDate(firstValue(currentUser, [
                "createdAt", "dateCreated", "registrationDate"
            ], "—"));
    }

    updateProfile();

    // =====================================
    // NAVIGATION
    // =====================================

    function showSection(sectionId) {
        const target = document.getElementById(sectionId);

        if (!target) return;

        sections.forEach(section => {
            section.classList.toggle("active", section.id === sectionId);
        });

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionId
            );
        });

        if (sidebar) sidebar.classList.remove("open");

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    navLinks.forEach(link => {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showSection(this.dataset.section);
            history.replaceState(null, "", "#" + this.dataset.section);
        });
    });

    document.querySelectorAll("[data-go-section]").forEach(button => {
        button.addEventListener("click", function () {
            showSection(this.dataset.goSection);
            history.replaceState(null, "", "#" + this.dataset.goSection);
        });
    });

    if (menuToggle) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });
    }

    const startingSection = location.hash.replace("#", "");

    if (startingSection && document.getElementById(startingSection)) {
        showSection(startingSection);
    }

    // =====================================
    // AVAILABILITY
    // =====================================

    function getDonorId() {
        return firstValue(currentUser, [
            "id", "userId", "donorId", "email"
        ], "default-donor");
    }

    function getAvailabilityRecords() {
        const data = getStorage(AVAILABILITY_KEY, {});
        return Array.isArray(data) ? {} : data;
    }

    function loadAvailability() {
        const records = getAvailabilityRecords();
        const record = records[getDonorId()];

        if (!record) return;

        const radio = document.querySelector(
            `input[name="availability"][value="${record.status}"]`
        );

        if (radio) radio.checked = true;

        document.getElementById("availabilityNotes").value =
            record.notes || "";

        document.getElementById("currentAvailability").textContent =
            record.status;

        document.getElementById("overviewAvailability").textContent =
            record.status;

        document.getElementById("lastUpdated").textContent =
            formatDate(record.updatedAt);

        document.getElementById("availabilityDate").textContent =
            "Last updated: " + formatDate(record.updatedAt);

        document.getElementById("availabilityDot").className =
            "status-dot " + record.status.toLowerCase();
    }

    loadAvailability();

    availabilityForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const selected = document.querySelector(
            'input[name="availability"]:checked'
        );

        if (!selected) {
            availabilityMessage.textContent =
                "Please select your availability status.";
            availabilityMessage.className = "form-message error";
            return;
        }

        const records = getAvailabilityRecords();

        records[getDonorId()] = {
            status: selected.value,
            notes: document.getElementById("availabilityNotes").value.trim(),
            updatedAt: new Date().toISOString()
        };

        saveStorage(AVAILABILITY_KEY, records);

        availabilityMessage.textContent = "Availability successfully updated.";
        availabilityMessage.className = "form-message success";

        loadAvailability();
    });

    // =====================================
    // BLOOD REQUESTS
    // =====================================

    function getRequests() {
        const data = getStorage(REQUESTS_KEY, []);
        return Array.isArray(data) ? data : [];
    }

    function getRequestStatus(request) {
        return String(firstValue(request, [
            "status", "requestStatus"
        ], "Pending"));
    }

    function getRequestPriority(request) {
        return String(firstValue(request, [
            "priority", "requestType", "requestPriority"
        ], "Normal"));
    }

    function isUrgent(request) {
        return getRequestPriority(request).toLowerCase().includes("urgent");
    }

    function renderRequests() {
        const requests = getRequests();

        const search = requestSearch.value.toLowerCase().trim();
        const bloodFilter = bloodTypeFilter.value;
        const priority = priorityFilter.value;

        const filtered = requests.filter(request => {

            const patient = String(firstValue(request, [
                "patientFullName", "patientName", "fullName",
                "requesterName", "name"
            ], "")).toLowerCase();

            const hospital = String(firstValue(request, [
                "hospital", "hospitalName", "location"
            ], "")).toLowerCase();

            const bloodType = String(firstValue(request, [
                "bloodType", "requiredBloodType"
            ], "")).toUpperCase();

            const requestPriority = getRequestPriority(request);

            const matchesSearch =
                patient.includes(search) || hospital.includes(search);

            const matchesBlood =
                !bloodFilter || bloodType === bloodFilter;

            const matchesPriority =
                !priority ||
                requestPriority.toLowerCase().includes(priority.toLowerCase());

            return matchesSearch && matchesBlood && matchesPriority;
        });

        document.getElementById("totalRequests").textContent =
            requests.length;

        document.getElementById("pendingRequests").textContent =
            requests.filter(request =>
                getRequestStatus(request).toLowerCase() === "pending"
            ).length;

        document.getElementById("urgentRequests").textContent =
            requests.filter(isUrgent).length;

        document.getElementById("overviewRequests").textContent =
            requests.length;

        document.getElementById("requestBadge").textContent =
            requests.length;

        document.getElementById("requestCount").textContent =
            filtered.length;

        if (filtered.length === 0) {
            requestsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🩸</div>
                    <h3>No Blood Requests Found</h3>
                    <p>
                        There are no requests matching your search or filter.
                        Patient requests will appear here when submitted.
                    </p>
                </div>
            `;
            return;
        }

        requestsContainer.innerHTML = filtered.map((request, index) => {

            const patient = firstValue(request, [
                "patientFullName", "patientName", "fullName",
                "requesterName", "name"
            ], "Patient");

            const blood = firstValue(request, [
                "bloodType", "requiredBloodType"
            ]);

            const units = firstValue(request, [
                "unitsNeeded", "units", "numberOfUnits"
            ]);

            const hospital = firstValue(request, [
                "hospital", "hospitalName"
            ]);

            const location = firstValue(request, [
                "location", "address"
            ]);

            const date = firstValue(request, [
                "dateNeeded", "neededDate", "requiredDate"
            ]);

            const status = getRequestStatus(request);
            const priorityText = getRequestPriority(request);

            const id = firstValue(request, [
                "requestId", "id", "referenceNumber"
            ], String(index + 1));

            const statusClass = status.toLowerCase().replace(/\s+/g, "-");
            const priorityClass = priorityText.toLowerCase().includes("urgent")
                ? "urgent" : "";

            return `
                <article class="request-card">

                    <div class="request-card-top">
                        <div>
                            <div class="request-patient">
                                ${escapeHTML(patient)}
                            </div>
                            <div class="request-reference">
                                Request ID: ${escapeHTML(id)}
                            </div>
                        </div>

                        <div class="blood-type">
                            ${escapeHTML(blood)}
                        </div>
                    </div>

                    <div class="request-details-grid">

                        <div class="request-detail">
                            <label>Units Needed</label>
                            <strong>${escapeHTML(units)}</strong>
                        </div>

                        <div class="request-detail">
                            <label>Hospital</label>
                            <strong>${escapeHTML(hospital)}</strong>
                        </div>

                        <div class="request-detail">
                            <label>Location</label>
                            <strong>${escapeHTML(location)}</strong>
                        </div>

                        <div class="request-detail">
                            <label>Date Needed</label>
                            <strong>${escapeHTML(formatDate(date))}</strong>
                        </div>

                    </div>

                    <div class="request-card-bottom">

                        <div class="request-tags">
                            <span class="status-tag ${escapeHTML(statusClass)}">
                                ${escapeHTML(status)}
                            </span>

                            <span class="priority-tag ${priorityClass}">
                                ${escapeHTML(priorityText)}
                            </span>
                        </div>

                        <button type="button"
                            class="view-request-button"
                            data-request-index="${requests.indexOf(request)}">
                            View Details
                        </button>

                    </div>

                </article>
            `;
        }).join("");
    }

    function showRequestDetails(index) {
        const request = getRequests()[index];

        if (!request) return;

        const fields = [
            ["Patient Name", firstValue(request, [
                "patientFullName", "patientName", "fullName",
                "requesterName", "name"
            ])],
            ["Contact Number", firstValue(request, [
                "contactNumber", "phone", "mobile"
            ])],
            ["Blood Type", firstValue(request, [
                "bloodType", "requiredBloodType"
            ])],
            ["Units Needed", firstValue(request, [
                "unitsNeeded", "units", "numberOfUnits"
            ])],
            ["Hospital", firstValue(request, [
                "hospital", "hospitalName"
            ])],
            ["Location", firstValue(request, [
                "location", "address"
            ])],
            ["Date Needed", formatDate(firstValue(request, [
                "dateNeeded", "neededDate", "requiredDate"
            ]))],
            ["Priority", getRequestPriority(request)],
            ["Status", getRequestStatus(request)],
            ["Notes", firstValue(request, [
                "notes", "requestNotes"
            ])]
        ];

        requestDetails.innerHTML = `
            <div class="modal-detail-grid">
                ${fields.map(field => `
                    <div class="modal-detail">
                        <label>${escapeHTML(field[0])}</label>
                        <strong>${escapeHTML(field[1])}</strong>
                    </div>
                `).join("")}
            </div>
        `;

        requestModal.classList.add("show");
    }

    requestsContainer.addEventListener("click", function (event) {
        const button = event.target.closest("[data-request-index]");

        if (!button) return;

        showRequestDetails(Number(button.dataset.requestIndex));
    });

    requestSearch.addEventListener("input", renderRequests);
    bloodTypeFilter.addEventListener("change", renderRequests);
    priorityFilter.addEventListener("change", renderRequests);

    document.getElementById("refreshRequests").addEventListener(
        "click", renderRequests
    );

    document.getElementById("closeRequestModal").addEventListener(
        "click", () => requestModal.classList.remove("show")
    );

    document.getElementById("closeRequestDetails").addEventListener(
        "click", () => requestModal.classList.remove("show")
    );

    requestModal.addEventListener("click", function (event) {
        if (event.target === requestModal) {
            requestModal.classList.remove("show");
        }
    });

    renderRequests();

    // Update if another page in the same browser changes localStorage.
    window.addEventListener("storage", function (event) {
        if (event.key === REQUESTS_KEY) renderRequests();
        if (event.key === AVAILABILITY_KEY) loadAvailability();
    });

    // =====================================
    // LOGOUT
    // =====================================

    document.getElementById("logoutButton").addEventListener("click", function () {
        logoutModal.classList.add("show");
    });

    document.getElementById("cancelLogout").addEventListener("click", function () {
        logoutModal.classList.remove("show");
    });

    document.getElementById("confirmLogout").addEventListener("click", function () {

        const sessionKeys = [
            "gpbd_current_user",
            "currentUser",
            "loggedInUser",
            "gpbd_logged_in_user",
            "userSession",
            "current_user"
        ];

        sessionKeys.forEach(key => {
            sessionStorage.removeItem(key);
            localStorage.removeItem(key);
        });

        window.location.href = "login.html";
    });

    logoutModal.addEventListener("click", function (event) {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }
    });

    // =====================================
    // FOOTER
    // =====================================

    document.getElementById("currentYear").textContent =
        new Date().getFullYear();

});
