
// =====================================
// 1. ADMIN SIDEBAR TOGGLE
// =====================================


const sidebarToggle = document.getElementById("sidebarToggle");
const adminSidebar = document.getElementById("adminSidebar");

if (sidebarToggle && adminSidebar) {
    sidebarToggle.addEventListener("click", function () {
        adminSidebar.classList.toggle("show");
    });
}


// =====================================
// 2. CURRENT DATE
// =====================================

const currentDate = document.getElementById("currentDate");

if (currentDate) {

    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });

}


// =====================================
// 3. REQUEST SEARCH
// =====================================

const requestSearch = document.getElementById("requestSearch");
const requestTableBody = document.getElementById("requestTableBody");
const noResults = document.getElementById("noResults");

if (requestSearch && requestTableBody) {

    requestSearch.addEventListener("input", function () {

        const searchValue = requestSearch.value.toLowerCase();
        const rows = requestTableBody.querySelectorAll("tr");

        let visibleRows = 0;

        rows.forEach(function (row) {

            const rowText = row.textContent.toLowerCase();

            if (rowText.includes(searchValue)) {
                row.style.display = "";
                visibleRows++;
            } else {
                row.style.display = "none";
            }

        });

        if (noResults) {
            noResults.style.display =
                visibleRows === 0 ? "block" : "none";
        }

    });

}


// =====================================
// 4. VIEW REQUEST DETAILS
// =====================================

const viewButtons = document.querySelectorAll(".view-btn");

viewButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const patientName = button.dataset.patient;

        alert(
            "Request Details\n\n" +
            "Patient: " + patientName +
            "\n\nThis is a prototype preview. " +
            "Actual request details will be loaded from the database."
        );

    });

});
