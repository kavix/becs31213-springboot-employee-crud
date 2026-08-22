document.addEventListener("DOMContentLoaded", () => {
    const apiBaseUrl = `${window.APP_API_BASE_URL || "http://localhost:8080"}/api/v1/employees`;
    const employeeForm = document.getElementById("employeeForm");
    const employeeTableBody = document.getElementById("employeeTableBody");
    const table = employeeTableBody.closest("table");
    const tableState = document.getElementById("tableState");
    const employeeCount = document.getElementById("employeeCount");
    const formMessage = document.getElementById("formMessage");
    const employeeId = document.getElementById("employeeId");
    const firstName = document.getElementById("firstName");
    const lastName = document.getElementById("lastName");
    const email = document.getElementById("email");
    const saveButton = document.getElementById("saveButton");
    const cancelButton = document.getElementById("cancelButton");
    const refreshButton = document.getElementById("refreshButton");
    const formTitle = document.getElementById("formTitle");
    const formKicker = document.getElementById("formKicker");

    function showMessage(message = "", isError = false) {
        formMessage.textContent = message;
        formMessage.classList.toggle("error", isError);
    }

    function showTableState(message, showTable = false) {
        tableState.textContent = message;
        tableState.hidden = showTable;
        table.hidden = !showTable;
    }

    async function parseResponse(response) {
        if (response.ok) {
            return response.status === 204 ? null : response.json();
        }

        const payload = await response.json().catch(() => null);
        throw new Error(payload?.detail || `Request failed with status ${response.status}`);
    }

    async function loadEmployees() {
        showTableState("Loading employees…");
        refreshButton.disabled = true;
        try {
            const employees = await fetch(apiBaseUrl).then(parseResponse);
            renderEmployees(employees);
        } catch (error) {
            showTableState(error.message || "Unable to load employees.");
        } finally {
            refreshButton.disabled = false;
        }
    }

    function renderEmployees(employees) {
        employeeTableBody.replaceChildren();
        employeeCount.textContent = employees.length;

        if (employees.length === 0) {
            showTableState("No employees yet. Add the first record to get started.");
            return;
        }

        employees.forEach((employee) => {
            const row = document.createElement("tr");
            const nameCell = document.createElement("td");
            const initials = document.createElement("span");
            const name = document.createElement("span");
            const emailCell = document.createElement("td");
            const actionsCell = document.createElement("td");
            const actions = document.createElement("div");
            const editButton = document.createElement("button");
            const deleteButton = document.createElement("button");

            initials.className = "employee-initials";
            initials.textContent = `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase();
            initials.setAttribute("aria-hidden", "true");
            name.className = "employee-name";
            name.textContent = `${employee.firstName} ${employee.lastName}`;
            nameCell.append(initials, name);
            emailCell.textContent = employee.email;

            actions.className = "row-actions";
            editButton.className = "action-button";
            editButton.type = "button";
            editButton.dataset.action = "edit";
            editButton.dataset.id = employee.id;
            editButton.textContent = "Edit";
            deleteButton.className = "action-button delete";
            deleteButton.type = "button";
            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = employee.id;
            deleteButton.textContent = "Delete";
            actions.append(editButton, deleteButton);
            actionsCell.append(actions);
            row.append(nameCell, emailCell, actionsCell);
            employeeTableBody.append(row);
        });

        showTableState("", true);
    }

    function resetForm() {
        employeeForm.reset();
        employeeId.value = "";
        formTitle.textContent = "Add an employee";
        formKicker.textContent = "NEW RECORD";
        saveButton.textContent = "Save employee";
        cancelButton.classList.add("hidden");
        showMessage();
    }

    async function editEmployee(id) {
        try {
            const employee = await fetch(`${apiBaseUrl}/${id}`).then(parseResponse);
            employeeId.value = employee.id;
            firstName.value = employee.firstName;
            lastName.value = employee.lastName;
            email.value = employee.email;
            formTitle.textContent = "Edit employee";
            formKicker.textContent = "UPDATE RECORD";
            saveButton.textContent = "Update employee";
            cancelButton.classList.remove("hidden");
            showMessage("Editing this employee.");
            firstName.focus();
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
            showMessage(error.message || "Unable to load employee.", true);
        }
    }

    async function deleteEmployee(id, name) {
        if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) {
            return;
        }

        try {
            await fetch(`${apiBaseUrl}/${id}`, { method: "DELETE" }).then(parseResponse);
            showMessage("Employee deleted.");
            if (employeeId.value === id) {
                resetForm();
            }
            await loadEmployees();
        } catch (error) {
            showMessage(error.message || "Unable to delete employee.", true);
        }
    }

    employeeForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!employeeForm.reportValidity()) {
            return;
        }

        const id = employeeId.value;
        const isEditing = Boolean(id);
        saveButton.disabled = true;
        showMessage(isEditing ? "Updating employee…" : "Saving employee…");

        try {
            const response = await fetch(isEditing ? `${apiBaseUrl}/${id}` : apiBaseUrl, {
                method: isEditing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: firstName.value,
                    lastName: lastName.value,
                    email: email.value
                })
            });
            await parseResponse(response);
            resetForm();
            showMessage(isEditing ? "Employee updated successfully." : "Employee added successfully.");
            await loadEmployees();
        } catch (error) {
            showMessage(error.message || "Unable to save employee.", true);
        } finally {
            saveButton.disabled = false;
        }
    });

    employeeTableBody.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (!button) {
            return;
        }
        const row = button.closest("tr");
        const name = row.querySelector(".employee-name").textContent;
        if (button.dataset.action === "edit") {
            editEmployee(button.dataset.id);
        } else {
            deleteEmployee(button.dataset.id, name);
        }
    });

    cancelButton.addEventListener("click", resetForm);
    refreshButton.addEventListener("click", loadEmployees);
    loadEmployees();
});
