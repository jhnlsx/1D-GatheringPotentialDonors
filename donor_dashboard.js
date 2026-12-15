document.addEventListener("DOMContentLoaded", function () {

    // STORAGE KEYS
    const REQUESTS_KEY = "gpbd_blood_requests";
    const AVAILABILITY_KEY = "gpbd_donor_availability";
    const PROFILE_KEY = "gpbd_donor_profile";

    // HELPERS
    function getStorage(key, fallback) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return data === null ? fallback : data;
        } catch (error) {
            return fallback;
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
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

    function firstValue(object, keys, fallback = "") {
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

    // CURRENT USER
    function getCurrentUser() {
        const keys = [
            "gpbd_current_user",
            "currentUser",
            "loggedInUser",
            "gpbd_logged_in_user",
            "userSession",
            "current_user"
        ];

        for (const key of keys) {
            const user = getStorage(key, null);
            if (user && typeof user === "object") return user;
        }
        return {};
    }

    const currentUser = getCurrentUser();

    function getUserId() {
        return String(firstValue(currentUser, [
            "id", "userId", "donorId", "email"
        ], "default-donor"));
    }

    // PROFILE MANAGEMENT
    function getAllProfiles() {
        return getStorage(PROFILE_KEY, {});
    }

    function getProfileData() {
        const profiles = getAllProfiles();
        const saved = profiles[getUserId()] || {};

        return {
            fullName: saved.fullName || firstValue(currentUser, [
                "fullName", "name", "fullname"
            ], "Blood Donor"),
            birthdate: saved.birthdate || firstValue(currentUser, [
                "birthdate", "birthDate", "dob"
            ]),
            gender: saved.gender || firstValue(currentUser, ["gender"]),
            email: saved.email || firstValue(currentUser, [
                "email", "emailAddress"
            ]),
            phone: saved.phone || firstValue(currentUser, [
                "phone", "contactNumber", "mobile"
            ]),
            address: saved.address || firstValue(currentUser, [
                "address", "completeAddress"
            ]),
            picture: saved.picture || "",
            createdAt: saved.createdAt || firstValue(currentUser, [
                "createdAt", "dateCreated", "registrationDate"
            ])
        };
    }

    function setAvatar(element, name, picture) {
        if (!element) return;

        element.textContent = name.trim().charAt(0).toUpperCase() || "D";

        if (picture) {
            element.style.backgroundImage = `url("${picture}")`;
            element.style.backgroundSize = "cover";
            element.style.backgroundPosition = "center";
            element.style.color = "transparent";
        } else {
            element.style.backgroundImage = "none";
            element.style.color = "";
        }
    }

    function updateProfileDisplay(data) {
        document.getElementById("profileDonorName").textContent = data.fullName;
        document.getElementById("profileFullName").textContent = data.fullName;
        document.getElementById("profileBirthdate").textContent = data.birthdate || "—";
        document.getElementById("profileGender").textContent = data.gender || "—";
        document.getElementById("profileEmail").textContent = data.email || "—";
        document.getElementById("profilePhone").textContent = data.phone || "—";
        document.getElementById("profileAddress").textContent = data.address || "—";
        document.getElementById("profileCreatedAt").textContent = formatDate(data.createdAt);

        document.getElementById("sidebarDonorName").textContent = data.fullName;
        document.getElementById("topbarDonorName").textContent = data.fullName;
        document.getElementById("welcomeDonorName").textContent = data.fullName;

        setAvatar(document.getElementById("profileAvatar"), data.fullName, data.picture);
        setAvatar(document.getElementById("sidebarAvatar"), data.fullName, data.picture);
        setAvatar(document.getElementById("topbarAvatar"), data.fullName, data.picture);
    }

    const profileView = document.getElementById("profileView");
    const editProfileForm = document.getElementById("editProfileForm");
    const editProfileButton = document.getElementById("editProfileButton");
    const cancelProfileEdit = document.getElementById("cancelProfileEdit");
    const profileMessage = document.getElementById("profileMessage");
    const pictureInput = document.getElementById("profilePicture");

    let selectedPicture = "";

    function fillProfileForm(data) {
        document.getElementById("editFullName").value = data.fullName;
        document.getElementById("editBirthdate").value = data.birthdate;
        document.getElementById("editGender").value = data.gender;
        document.getElementById("editEmail").value = data.email;
        document.getElementById("editPhone").value = data.phone;
        document.getElementById("editAddress").value = data.address;

        selectedPicture = data.picture;
        setAvatar(document.getElementById("editProfileAvatar"), data.fullName, data.picture);
    }

    function openEditProfile() {
        fillProfileForm(getProfileData());
        profileView.hidden = true;
        editProfileForm.hidden = false;
        editProfileButton.hidden = true;
        profileMessage.textContent = "";
        profileMessage.className = "profile-message";
    }

    function closeEditProfile() {
        editProfileForm.hidden = true;
        profileView.hidden = false;
        editProfileButton.hidden = false;
        pictureInput.value = "";
    }

    editProfileButton.addEventListener("click", openEditProfile);
    cancelProfileEdit.addEventListener("click", closeEditProfile);

    // PROFILE PICTURE PREVIEW
    pictureInput.addEventListener("change", function () {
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
            selectedPicture = event.target.result;
            setAvatar(
                document.getElementById("editProfileAvatar"),
                document.getElementById("editFullName").value,
                selectedPicture
            );
        };

        reader.readAsDataURL(file);
    });

    document.getElementById("editFullName").addEventListener("input", function () {
        setAvatar(
            document.getElementById("editProfileAvatar"),
            this.value,
            selectedPicture
        );
    });

    // SAVE PROFILE
    editProfileForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const oldData = getProfileData();

        const data = {
            fullName: document.getElementById("editFullName").value.trim(),
            birthdate: document.getElementById("editBirthdate").value,
            gender: document.getElementById("editGender").value,
            email: document.getElementById("editEmail").value.trim(),
            phone: document.getElementById("editPhone").value.trim(),
            address: document.getElementById("editAddress").value.trim(),
            picture: selectedPicture,
            createdAt: oldData.createdAt
        };

        if (!data.fullName || !data.email) {
            profileMessage.textContent = "Please enter your full name and email address.";
            profileMessage.className = "profile-message error";
            return;
        }

        const profiles = getAllProfiles();
        profiles[getUserId()] = data;

        try {
            saveStorage(PROFILE_KEY, profiles);
        } catch (error) {
            profileMessage.textContent = "Unable to save. Try using a smaller profile picture.";
            profileMessage.className = "profile-message error";
            return;
        }

        updateProfileDisplay(data);
        closeEditProfile();
    });

    updateProfileDisplay(getProfileData());

    // NAVIGATION
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll(".dashboard-section");

    function showSection(sectionId) {
        const target = document.getElementById(sectionId);
        if (!target) return;

        sections.forEach(section => {
            section.classList.toggle("active", section.id === sectionId);
        });

        navLinks.forEach(link => {
            link.classList.toggle("active", link.dataset.section === sectionId);
        });

        sidebar.classList.remove("open");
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

    menuToggle.addEventListener("click", function () {
        sidebar.classList.toggle("open");
    });

    const startingSection = location.hash.replace("#", "");
    if (startingSection && document.getElementById(startingSection)) {
        showSection(startingSection);
    }

    // AVAILABILITY
    function getAvailabilityRecords() {
        const data = getStorage(AVAILABILITY_KEY, {});
        return Array.isArray(data) ? {} : data;
    }

    function loadAvailability() {
        const records = getAvailabilityRecords();
        const record = records[getUserId()];
        if (!record) return;

        const radio = document.querySelector(
            `input[name="availability"][value="${record.status}"]`
        );

        if (radio) radio.checked = true;

        document.getElementById("availabilityNotes").value = record.notes || "";
        document.getElementById("currentAvailability").textContent = record.status;
        document.getElementById("overviewAvailability").textContent = record.status;
        document.getElementById("lastUpdated").textContent = formatDate(record.updatedAt);
        document.getElementById("availabilityDate").textContent =
            "Last updated: " + formatDate(record.updatedAt);
        document.getElementById("availabilityDot").className =
            "status-dot " + record.status.toLowerCase();
    }

    loadAvailability();

    document.getElementById("availabilityForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const selected = document.querySelector('input[name="availability"]:checked');
        const message = document.getElementById("availabilityMessage");

        if (!selected) {
            message.textContent = "Please select your availability status.";
            message.className = "form-message error";
            return;
        }

        const records = getAvailabilityRecords();

        records[getUserId()] = {
            status: selected.value,
            notes: document.getElementById("availabilityNotes").value.trim(),
            updatedAt: new Date().toISOString()
        };

        saveStorage(AVAILABILITY_KEY, records);

        message.textContent = "Availability successfully updated.";
        message.className = "form-message success";
        loadAvailability();
    });

    // BLOOD REQUESTS
    const requestsContainer = document.getElementById("requestsContainer");
    const requestSearch = document.getElementById("requestSearch");
    const bloodTypeFilter = document.getElementById("bloodTypeFilter");
    const priorityFilter = document.getElementById("priorityFilter");

    function getRequests() {
        const data = getStorage(REQUESTS_KEY, []);
        return Array.isArray(data) ? data : [];
    }

    function getRequestStatus(request) {
        return String(firstValue(request, ["status", "requestStatus"], "Pending"));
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
                "patientFullName", "patientName", "fullName", "requesterName", "name"
            ])).toLowerCase();

            const hospital = String(firstValue(request, [
                "hospital", "hospitalName", "location"
            ])).toLowerCase();

            const blood = String(firstValue(request, [
                "bloodType", "requiredBloodType"
            ])).toUpperCase();

            const requestPriority = getRequestPriority(request);

            return (
                (patient.includes(search) || hospital.includes(search)) &&
                (!bloodFilter || blood === bloodFilter) &&
                (!priority || requestPriority.toLowerCase().includes(priority.toLowerCase()))
            );
        });

        document.getElementById("totalRequests").textContent = requests.length;
        document.getElementById("pendingRequests").textContent =
            requests.filter(request => getRequestStatus(request).toLowerCase() === "pending").length;
        document.getElementById("urgentRequests").textContent =
            requests.filter(isUrgent).length;
        document.getElementById("overviewRequests").textContent = requests.length;
        document.getElementById("requestBadge").textContent = requests.length;
        document.getElementById("requestCount").textContent = filtered.length;

        if (filtered.length === 0) {
            requestsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🩸</div>
                    <h3>No Blood Requests Found</h3>
                    <p>Patient requests will appear here once submitted.</p>
                </div>`;
            return;
        }

        requestsContainer.innerHTML = filtered.map(request => {
            const patient = firstValue(request, [
                "patientFullName", "patientName", "fullName", "requesterName", "name"
            ], "Patient");

            const blood = firstValue(request, ["bloodType", "requiredBloodType"], "—");
            const units = firstValue(request, ["unitsNeeded", "units", "numberOfUnits"], "—");
            const hospital = firstValue(request, ["hospital", "hospitalName"], "—");
            const location = firstValue(request, ["location", "address"], "—");
            const date = firstValue(request, ["dateNeeded", "neededDate", "requiredDate"], "—");
            const status = getRequestStatus(request);
            const priorityText = getRequestPriority(request);
            const id = firstValue(request, ["requestId", "id", "referenceNumber"], "—");
            const statusClass = status.toLowerCase().replace(/\s+/g, "-");
            const priorityClass = isUrgent(request) ? "urgent" : "";

            return `
                <article class="request-card">
                    <div class="request-card-top">
                        <div>
                            <div class="request-patient">${escapeHTML(patient)}</div>
                            <div class="request-reference">Request ID: ${escapeHTML(id)}</div>
                        </div>
                        <div class="blood-type">${escapeHTML(blood)}</div>
                    </div>

                    <div class="request-details-grid">
                        <div class="request-detail"><label>Units Needed</label><strong>${escapeHTML(units)}</strong></div>
                        <div class="request-detail"><label>Hospital</label><strong>${escapeHTML(hospital)}</strong></div>
                        <div class="request-detail"><label>Location</label><strong>${escapeHTML(location)}</strong></div>
                        <div class="request-detail"><label>Date Needed</label><strong>${escapeHTML(formatDate(date))}</strong></div>
                    </div>

                    <div class="request-card-bottom">
                        <div class="request-tags">
                            <span class="status-tag ${escapeHTML(statusClass)}">${escapeHTML(status)}</span>
                            <span class="priority-tag ${priorityClass}">${escapeHTML(priorityText)}</span>
                        </div>
                        <button type="button" class="view-request-button"
                            data-request-id="${escapeHTML(id)}">View Details</button>
                    </div>
                </article>`;
        }).join("");
    }

    // REQUEST DETAILS MODAL
    const requestModal = document.getElementById("requestModal");
    const requestDetails = document.getElementById("requestDetails");

    requestsContainer.addEventListener("click", function (event) {
        const button = event.target.closest("[data-request-id]");
        if (!button) return;

        const request = getRequests().find(item =>
            String(firstValue(item, ["requestId", "id", "referenceNumber"], "")) ===
            button.dataset.requestId
        );

        if (!request) return;

        const fields = [
            ["Patient Name", firstValue(request, [
                "patientFullName", "patientName", "fullName", "requesterName", "name"
            ], "—")],
            ["Contact Number", firstValue(request, ["contactNumber", "phone", "mobile"], "—")],
            ["Blood Type", firstValue(request, ["bloodType", "requiredBloodType"], "—")],
            ["Units Needed", firstValue(request, ["unitsNeeded", "units", "numberOfUnits"], "—")],
            ["Hospital", firstValue(request, ["hospital", "hospitalName"], "—")],
            ["Location", firstValue(request, ["location", "address"], "—")],
            ["Date Needed", formatDate(firstValue(request, [
                "dateNeeded", "neededDate", "requiredDate"
            ], "—"))],
            ["Priority", getRequestPriority(request)],
            ["Status", getRequestStatus(request)],
            ["Notes", firstValue(request, ["notes", "requestNotes"], "—")]
        ];

        requestDetails.innerHTML = `
            <div class="modal-detail-grid">
                ${fields.map(field => `
                    <div class="modal-detail">
                        <label>${escapeHTML(field[0])}</label>
                        <strong>${escapeHTML(field[1])}</strong>
                    </div>
                `).join("")}
            </div>`;

        requestModal.classList.add("show");
    });

    requestSearch.addEventListener("input", renderRequests);
    bloodTypeFilter.addEventListener("change", renderRequests);
    priorityFilter.addEventListener("change", renderRequests);
    document.getElementById("refreshRequests").addEventListener("click", renderRequests);

    document.getElementById("closeRequestModal").addEventListener("click", () => {
        requestModal.classList.remove("show");
    });

    document.getElementById("closeRequestDetails").addEventListener("click", () => {
        requestModal.classList.remove("show");
    });

    requestModal.addEventListener("click", function (event) {
        if (event.target === requestModal) requestModal.classList.remove("show");
    });

    renderRequests();

    window.addEventListener("storage", function (event) {
        if (event.key === REQUESTS_KEY) renderRequests();
        if (event.key === AVAILABILITY_KEY) loadAvailability();
        if (event.key === PROFILE_KEY) updateProfileDisplay(getProfileData());
    });

    // LOGOUT
    const logoutModal = document.getElementById("logoutModal");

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
        if (event.target === logoutModal) logoutModal.classList.remove("show");
    });

    // FOOTER
    document.getElementById("currentYear").textContent = new Date().getFullYear();

});