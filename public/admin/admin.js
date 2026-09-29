/* ============================================================
   APANI SARKAR
   ADMIN PANEL JAVASCRIPT
   ============================================================ */

"use strict";

/* ============================================================
   GLOBAL VARIABLES
   ============================================================ */

let services = [];
let editingServiceId = null;

let customers = [];
let pendingCustomers = [];
let walletRequests = [];
let paymentRequests = [];


/* ============================================================
   API HELPER
   ============================================================ */

async function apiRequest(url, options = {}) {

    try {

        const defaultOptions = {
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            }
        };

        const finalOptions = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...(options.headers || {})
            }
        };

        const response = await fetch(url, finalOptions);

        let data = null;

        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        if (!response.ok) {

            throw new Error(
                data.message ||
                data.error ||
                `Request failed: ${response.status}`
            );
        }

        return data;

    } catch (error) {

        console.error("API ERROR:", error);

        showMessage(
            error.message || "Something went wrong",
            "error"
        );

        throw error;
    }
}


/* ============================================================
   MESSAGE
   ============================================================ */

function showMessage(message, type = "success") {

    const oldMessage = document.getElementById("adminMessage");

    if (oldMessage) {
        oldMessage.remove();
    }

    const div = document.createElement("div");

    div.id = "adminMessage";

    div.textContent = message;

    div.style.position = "fixed";
    div.style.top = "20px";
    div.style.right = "20px";
    div.style.zIndex = "99999";
    div.style.padding = "14px 20px";
    div.style.borderRadius = "10px";
    div.style.fontWeight = "600";
    div.style.boxShadow = "0 5px 20px rgba(0,0,0,0.2)";
    div.style.color = "#fff";

    if (type === "error") {
        div.style.background = "#dc2626";
    } else if (type === "warning") {
        div.style.background = "#f59e0b";
    } else {
        div.style.background = "#16a34a";
    }

    document.body.appendChild(div);

    setTimeout(() => {

        if (div) {
            div.remove();
        }

    }, 3000);
}


/* ============================================================
   ESCAPE HTML
   ============================================================ */

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* ============================================================
   DATE FORMAT
   ============================================================ */

function formatDate(dateValue) {

    if (!dateValue) {
        return "-";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return String(dateValue);
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


/* ============================================================
   ADMIN LOGIN CHECK
   ============================================================ */

async function checkAdminLogin() {

    try {

        const result = await apiRequest("/api/admin/me");

        if (!result || !result.admin) {

            window.location.href = "/admin/login.html";

            return false;
        }

        return true;

    } catch (error) {

        console.error("Admin login check failed:", error);

        return false;
    }
}


/* ============================================================
   LOGOUT
   ============================================================ */

async function logoutAdmin() {

    try {

        await fetch("/api/admin/logout", {
            method: "POST",
            credentials: "include"
        });

    } catch (error) {

        console.error("Logout error:", error);

    }

    window.location.href = "/admin/login.html";
}


/* ============================================================
   CUSTOMER MANAGEMENT
   ============================================================ */

async function loadCustomers() {

    try {

        const result = await apiRequest("/api/admin/customers");

        customers =
            Array.isArray(result)
                ? result
                : (result.customers || []);

        renderCustomers();

    } catch (error) {

        console.error("Load customers error:", error);
    }
}


function renderCustomers() {

    const tbody =
        document.getElementById("customersTableBody");

    if (!tbody) {
        return;
    }

    if (!customers.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;">
                    No customers found
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML = customers.map(customer => {

        return `
            <tr>

                <td>
                    ${escapeHtml(customer.id)}
                </td>

                <td>
                    ${escapeHtml(
                        customer.name ||
                        customer.full_name ||
                        "-"
                    )}
                </td>

                <td>
                    ${escapeHtml(
                        customer.mobile ||
                        customer.phone ||
                        "-"
                    )}
                </td>

                <td>
                    ${escapeHtml(
                        customer.email ||
                        "-"
                    )}
                </td>

                <td>
                    ₹${escapeHtml(
                        customer.wallet_balance ??
                        customer.balance ??
                        0
                    )}
                </td>

                <td>
                    ${escapeHtml(
                        customer.status ||
                        "-"
                    )}
                </td>

                <td>
                    ${formatDate(
                        customer.created_at
                    )}
                </td>

            </tr>
        `;

    }).join("");
}


/* ============================================================
   PENDING CUSTOMER APPROVAL
   ============================================================ */

async function loadPendingCustomers() {

    try {

        const result =
            await apiRequest(
                "/api/admin/pending-customers"
            );

        pendingCustomers =
            Array.isArray(result)
                ? result
                : (result.customers || []);

        renderPendingCustomers();

    } catch (error) {

        console.error(
            "Pending customers error:",
            error
        );
    }
}


function renderPendingCustomers() {

    const tbody =
        document.getElementById(
            "pendingCustomersTableBody"
        );

    if (!tbody) {
        return;
    }

    if (!pendingCustomers.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;">
                    No pending customers
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML =
        pendingCustomers.map(customer => {

            return `
                <tr>

                    <td>
                        ${escapeHtml(customer.id)}
                    </td>

                    <td>
                        ${escapeHtml(
                            customer.name ||
                            customer.full_name ||
                            "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            customer.mobile ||
                            customer.phone ||
                            "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            customer.email ||
                            "-"
                        )}
                    </td>

                    <td>
                        ${formatDate(
                            customer.created_at
                        )}
                    </td>

                    <td>

                        <button
                            class="btn btn-success"
                            onclick="approveCustomer(${Number(customer.id)})"
                        >
                            Approve
                        </button>

                        <button
                            class="btn btn-danger"
                            onclick="rejectCustomer(${Number(customer.id)})"
                        >
                            Reject
                        </button>

                    </td>

                </tr>
            `;

        }).join("");
}


/* ============================================================
   APPROVE CUSTOMER
   ============================================================ */

async function approveCustomer(customerId) {

    if (!confirm("Approve this customer?")) {
        return;
    }

    try {

        await apiRequest(
            `/api/admin/customers/${Number(customerId)}/approve`,
            {
                method: "POST"
            }
        );

        showMessage(
            "Customer approved successfully."
        );

        await loadPendingCustomers();
        await loadCustomers();

    } catch (error) {

        console.error(
            "Approve customer error:",
            error
        );
    }
}


/* ============================================================
   REJECT CUSTOMER
   ============================================================ */

async function rejectCustomer(customerId) {

    if (!confirm("Reject this customer?")) {
        return;
    }

    try {

        await apiRequest(
            `/api/admin/customers/${Number(customerId)}/reject`,
            {
                method: "POST"
            }
        );

        showMessage(
            "Customer rejected.",
            "warning"
        );

        await loadPendingCustomers();
        await loadCustomers();

    } catch (error) {

        console.error(
            "Reject customer error:",
            error
        );
    }
}


/* ============================================================
   SERVICE MANAGEMENT
   ============================================================ */

async function loadServices() {

    try {

        const result =
            await apiRequest(
                "/api/admin/services"
            );

        services =
            Array.isArray(result)
                ? result
                : (result.services || []);

        renderServices();

    } catch (error) {

        console.error(
            "Load services error:",
            error
        );
    }
}


/* ============================================================
   RENDER SERVICES
   ============================================================ */

function renderServices() {

    const tbody =
        document.getElementById(
            "servicesTableBody"
        );

    if (!tbody) {
        return;
    }

    const searchInput =
        document.getElementById(
            "serviceSearch"
        );

    const search =
        searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

    let filteredServices = services;

    if (search) {

        filteredServices =
            services.filter(service => {

                return (

                    String(
                        service.id || ""
                    ).toLowerCase().includes(search)

                    ||

                    String(
                        service.service_key || ""
                    ).toLowerCase().includes(search)

                    ||

                    String(
                        service.name || ""
                    ).toLowerCase().includes(search)

                    ||

                    String(
                        service.description || ""
                    ).toLowerCase().includes(search)

                    ||

                    String(
                        service.status || ""
                    ).toLowerCase().includes(search)

                );

            });
    }

    if (!filteredServices.length) {

        tbody.innerHTML = `
            <tr>
                <td
                    colspan="10"
                    style="text-align:center;"
                >
                    No services found
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML =
        filteredServices.map(service => {

            const isActive =
                service.status === "active";

            return `
                <tr>

                    <td>
                        ${escapeHtml(service.id)}
                    </td>

                    <td>
                        <span style="
                            font-size:24px;
                        ">
                            ${escapeHtml(
                                service.icon || "📄"
                            )}
                        </span>
                    </td>

                    <td>
                        <strong>
                            ${escapeHtml(
                                service.name || "-"
                            )}
                        </strong>
                    </td>

                    <td>
                        <code>
                            ${escapeHtml(
                                service.service_key || "-"
                            )}
                        </code>
                    </td>

                    <td>
                        ₹${escapeHtml(
                            service.cost ?? 0
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            service.page || "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            service.display_order ?? 0
                        )}
                    </td>

                    <td>

                        <span
                            class="status-badge"
                            style="
                                display:inline-block;
                                padding:5px 10px;
                                border-radius:20px;
                                font-size:12px;
                                font-weight:700;
                                background:${
                                    isActive
                                    ? "#dcfce7"
                                    : "#fee2e2"
                                };
                                color:${
                                    isActive
                                    ? "#166534"
                                    : "#991b1b"
                                };
                            "
                        >
                            ${
                                isActive
                                ? "🟢 Active"
                                : "🔴 Inactive"
                            }
                        </span>

                    </td>

                    <td>

                        <button
                            type="button"
                            class="btn btn-primary"
                            onclick="editService(${Number(service.id)})"
                        >
                            ✏️ Edit
                        </button>

                        <button
                            type="button"
                            class="btn ${
                                isActive
                                ? "btn-warning"
                                : "btn-success"
                            }"
                            onclick="toggleService(${Number(service.id)})"
                        >
                            ${
                                isActive
                                ? "🔴 Disable"
                                : "🟢 Activate"
                            }
                        </button>

                        <button
                            type="button"
                            class="btn btn-danger"
                            onclick="deleteService(${Number(service.id)})"
                        >
                            🗑️ Delete
                        </button>

                    </td>

                </tr>
            `;

        }).join("");
}


/* ============================================================
   SERVICE FORM SUBMIT
   ============================================================ */

async function saveService(event) {

    if (event) {
        event.preventDefault();
    }

    const nameElement =
        document.getElementById("serviceName");

    const keyElement =
        document.getElementById("serviceKey");

    const iconElement =
        document.getElementById("serviceIcon");

    const costElement =
        document.getElementById("serviceCost");

    const descriptionElement =
        document.getElementById(
            "serviceDescription"
        );

    const pageElement =
        document.getElementById("servicePage");

    const orderElement =
        document.getElementById("serviceOrder");

    const statusElement =
        document.getElementById("serviceStatus");


    const name =
        nameElement
            ? nameElement.value.trim()
            : "";

    const serviceKey =
        keyElement
            ? keyElement.value.trim()
            : "";

    const icon =
        iconElement
            ? iconElement.value.trim()
            : "";

    const description =
        descriptionElement
            ? descriptionElement.value.trim()
            : "";

    const page =
        pageElement
            ? pageElement.value.trim()
            : "";

    const cost =
        costElement
            ? Number(costElement.value)
            : 0;

    const displayOrder =
        orderElement
            ? Number(orderElement.value || 0)
            : 0;

    const status =
        statusElement
            ? statusElement.value
            : "active";


    if (!name) {

        showMessage(
            "Service name is required.",
            "error"
        );

        return;
    }

    if (!serviceKey) {

        showMessage(
            "Service key is required.",
            "error"
        );

        return;
    }

    if (!Number.isInteger(cost) || cost < 0) {

        showMessage(
            "Cost must be a valid non-negative number.",
            "error"
        );

        return;
    }

    if (
        !Number.isInteger(displayOrder) ||
        displayOrder < 0
    ) {

        showMessage(
            "Display order must be a valid number.",
            "error"
        );

        return;
    }


    const payload = {

        service_key: serviceKey,

        name: name,

        description: description,

        icon: icon || "📄",

        cost: cost,

        page: page,

        display_order: displayOrder,

        status:
            status === "inactive"
                ? "inactive"
                : "active"
    };


    try {

        if (editingServiceId) {

            await apiRequest(
                `/api/admin/services/${Number(editingServiceId)}`,
                {
                    method: "PUT",
                    body: JSON.stringify(payload)
                }
            );

            showMessage(
                "Service updated successfully."
            );

        } else {

            await apiRequest(
                "/api/admin/services",
                {
                    method: "POST",
                    body: JSON.stringify(payload)
                }
            );

            showMessage(
                "Service added successfully."
            );
        }


        resetServiceForm();

        await loadServices();

    } catch (error) {

        console.error(
            "Save service error:",
            error
        );
    }
}


/* ============================================================
   EDIT SERVICE
   ============================================================ */

function editService(serviceId) {

    const service =
        services.find(
            item =>
                Number(item.id) ===
                Number(serviceId)
        );

    if (!service) {

        showMessage(
            "Service not found.",
            "error"
        );

        return;
    }


    editingServiceId =
        Number(service.id);


    const titleElement =
        document.getElementById(
            "serviceFormTitle"
        );

    if (titleElement) {

        titleElement.textContent =
            "✏️ Edit Service";
    }


    const serviceName =
        document.getElementById(
            "serviceName"
        );

    const serviceKey =
        document.getElementById(
            "serviceKey"
        );

    const serviceIcon =
        document.getElementById(
            "serviceIcon"
        );

    const serviceCost =
        document.getElementById(
            "serviceCost"
        );

    const serviceDescription =
        document.getElementById(
            "serviceDescription"
        );

    const servicePage =
        document.getElementById(
            "servicePage"
        );

    const serviceOrder =
        document.getElementById(
            "serviceOrder"
        );

    const serviceStatus =
        document.getElementById(
            "serviceStatus"
        );


    if (serviceName) {
        serviceName.value =
            service.name || "";
    }

    if (serviceKey) {
        serviceKey.value =
            service.service_key || "";
    }

    if (serviceIcon) {
        serviceIcon.value =
            service.icon || "";
    }

    if (serviceCost) {
        serviceCost.value =
            service.cost ?? 0;
    }

    if (serviceDescription) {
        serviceDescription.value =
            service.description || "";
    }

    if (servicePage) {
        servicePage.value =
            service.page || "";
    }

    if (serviceOrder) {
        serviceOrder.value =
            service.display_order ?? 0;
    }

    if (serviceStatus) {

        serviceStatus.value =
            service.status === "inactive"
                ? "inactive"
                : "active";
    }


    const form =
        document.getElementById(
            "serviceForm"
        );

    if (form) {

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}


/* ============================================================
   RESET SERVICE FORM
   ============================================================ */

function resetServiceForm() {

    editingServiceId = null;


    const form =
        document.getElementById(
            "serviceForm"
        );

    if (form) {
        form.reset();
    }


    const titleElement =
        document.getElementById(
            "serviceFormTitle"
        );

    if (titleElement) {

        titleElement.textContent =
            "➕ Add New Service";
    }


    const serviceCost =
        document.getElementById(
            "serviceCost"
        );

    if (serviceCost) {
        serviceCost.value = 0;
    }


    const serviceOrder =
        document.getElementById(
            "serviceOrder"
        );

    if (serviceOrder) {
        serviceOrder.value = 0;
    }


    const serviceStatus =
        document.getElementById(
            "serviceStatus"
        );

    if (serviceStatus) {
        serviceStatus.value = "active";
    }
}


/* ============================================================
   TOGGLE SERVICE
   ============================================================ */

async function toggleService(serviceId) {

    const service =
        services.find(
            item =>
                Number(item.id) ===
                Number(serviceId)
        );

    if (!service) {

        showMessage(
            "Service not found.",
            "error"
        );

        return;
    }


    const isActive =
        service.status === "active";

    const newStatus =
        isActive
            ? "inactive"
            : "active";


    const actionText =
        isActive
            ? "disable"
            : "activate";


    if (
        !confirm(
            `Are you sure you want to ${actionText} "${service.name}"?`
        )
    ) {
        return;
    }


    try {

        await apiRequest(
            `/api/admin/services/${Number(serviceId)}/toggle`,
            {
                method: "POST",
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );


        showMessage(
            `Service ${actionText}d successfully.`
        );


        await loadServices();

    } catch (error) {

        console.error(
            "Toggle service error:",
            error
        );
    }
}


/* ============================================================
   DELETE SERVICE
   ============================================================ */

async function deleteService(serviceId) {

    const service =
        services.find(
            item =>
                Number(item.id) ===
                Number(serviceId)
        );

    if (!service) {

        showMessage(
            "Service not found.",
            "error"
        );

        return;
    }


    if (
        !confirm(
            `Delete "${service.name}" permanently?`
        )
    ) {
        return;
    }


    try {

        await apiRequest(
            `/api/admin/services/${Number(serviceId)}`,
            {
                method: "DELETE"
            }
        );


        showMessage(
            "Service deleted successfully."
        );


        if (
            editingServiceId &&
            Number(editingServiceId) ===
            Number(serviceId)
        ) {
            resetServiceForm();
        }


        await loadServices();

    } catch (error) {

        console.error(
            "Delete service error:",
            error
        );
    }
}


/* ============================================================
   WALLET / PAYMENT REQUESTS
   ============================================================ */

async function loadWalletRequests() {

    try {

        const result =
            await apiRequest(
                "/api/admin/wallet-requests"
            );

        walletRequests =
            Array.isArray(result)
                ? result
                : (result.requests || []);

        renderWalletRequests();

    } catch (error) {

        console.error(
            "Wallet requests error:",
            error
        );
    }
}


function renderWalletRequests() {

    const tbody =
        document.getElementById(
            "walletRequestsTableBody"
        );

    if (!tbody) {
        return;
    }


    if (!walletRequests.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;">
                    No wallet requests found
                </td>
            </tr>
        `;

        return;
    }


    tbody.innerHTML =
        walletRequests.map(request => {

            return `
                <tr>

                    <td>
                        ${escapeHtml(request.id)}
                    </td>

                    <td>
                        ${escapeHtml(
                            request.customer_name ||
                            request.name ||
                            "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            request.mobile ||
                            request.phone ||
                            "-"
                        )}
                    </td>

                    <td>
                        ₹${escapeHtml(
                            request.amount || 0
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            request.status || "-"
                        )}
                    </td>

                    <td>
                        ${formatDate(
                            request.created_at
                        )}
                    </td>

                </tr>
            `;

        }).join("");
}


/* ============================================================
   INITIALIZATION
   ============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        console.log(
            "APANI SARKAR ADMIN PANEL LOADED"
        );


        /* ----------------------------------------------------
           SERVICE EVENTS
        ---------------------------------------------------- */

        const serviceForm =
            document.getElementById(
                "serviceForm"
            );

        if (serviceForm) {

            serviceForm.addEventListener(
                "submit",
                saveService
            );
        }


        const cancelServiceButton =
            document.getElementById(
                "cancelServiceButton"
            );

        if (cancelServiceButton) {

            cancelServiceButton.addEventListener(
                "click",
                resetServiceForm
            );
        }


        const refreshServicesButton =
            document.getElementById(
                "refreshServices"
            );

        if (refreshServicesButton) {

            refreshServicesButton.addEventListener(
                "click",
                loadServices
            );
        }


        const serviceSearch =
            document.getElementById(
                "serviceSearch"
            );

        if (serviceSearch) {

            serviceSearch.addEventListener(
                "input",
                renderServices
            );
        }


        /* ----------------------------------------------------
           LOAD DATA
        ---------------------------------------------------- */

        await Promise.allSettled([

            loadCustomers(),

            loadPendingCustomers(),

            loadServices(),

            loadWalletRequests()

        ]);

    }
);


/* ============================================================
   GLOBAL FUNCTIONS
   ============================================================ */

window.saveService =
    saveService;

window.editService =
    editService;

window.resetServiceForm =
    resetServiceForm;

window.toggleService =
    toggleService;

window.deleteService =
    deleteService;

window.approveCustomer =
    approveCustomer;

window.rejectCustomer =
    rejectCustomer;

window.logoutAdmin =
    logoutAdmin;

window.loadServices =
    loadServices;

window.loadCustomers =
    loadCustomers;

window.loadPendingCustomers =
    loadPendingCustomers;

window.loadWalletRequests =
    loadWalletRequests;


/* ============================================================
   AUTO REFRESH
   ============================================================ */

setInterval(
    async function () {

        try {

            await loadServices();

        } catch (error) {

            console.error(
                "Auto refresh services error:",
                error
            );
        }

    },
    30000
);


/* ============================================================
   END OF ADMIN JS
   ============================================================ */