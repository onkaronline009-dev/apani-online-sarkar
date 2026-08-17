// ============================================================
// APANI ONLINE SARKAR
// ADMIN PANEL JAVASCRIPT
// CUSTOMER + WALLET + PAYMENT REQUESTS
// ============================================================

"use strict";


// ============================================================
// GLOBAL DATA
// ============================================================

let customers = [];

let walletRequests = [];


// ============================================================
// DOM READY
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        console.log(
            "===================================="
        );

        console.log(
            "APANI ONLINE SARKAR ADMIN JS START"
        );

        console.log(
            "===================================="
        );

        initializeAdmin();

    }
);


// ============================================================
// INITIALIZE ADMIN
// ============================================================

async function initializeAdmin() {

    try {

        const result =
            await apiRequest(
                "/api/admin/me",
                {
                    method: "GET"
                }
            );


        if (
            !result ||
            !result.success ||
            !result.admin
        ) {

            showAdminLogin();

            return;

        }


        console.log(
            "Admin Logged In:",
            result.admin.username
        );


        const usernameElement =
            document.getElementById(
                "adminUsername"
            );


        if (usernameElement) {

            usernameElement.textContent =
                result.admin.username;

        }


        setupEvents();

        await loadAllData();

    }

    catch (error) {

        console.error(
            "ADMIN INITIALIZE ERROR:",
            error
        );


        if (
            error.status === 401
        ) {

            showAdminLogin();

            return;

        }


        showMessage(
            error.message ||
            "Admin Panel load करताना error आला.",
            "error"
        );

    }

}


// ============================================================
// API REQUEST HELPER
// ============================================================

async function apiRequest(
    url,
    options = {}
) {

    const response =
        await fetch(
            url,
            {
                credentials: "same-origin",
                ...options,

                headers: {

                    "Content-Type":
                        "application/json",

                    ...(options.headers || {})

                }

            }
        );


    let data = null;


    try {

        data =
            await response.json();

    }

    catch (error) {

        data = null;

    }


    if (!response.ok) {

        const error =
            new Error(
                data &&
                data.message
                    ? data.message
                    : `HTTP Error ${response.status}`
            );


        error.status =
            response.status;


        error.data =
            data;


        throw error;

    }


    return data;

}


// ============================================================
// ADMIN LOGIN SCREEN
// ============================================================

function showAdminLogin() {

    document.body.innerHTML = `

        <div
            style="
                min-height:100vh;
                display:flex;
                align-items:center;
                justify-content:center;
                background:#f3f6fb;
                padding:20px;
                font-family:Arial, sans-serif;
            "
        >

            <div
                style="
                    width:100%;
                    max-width:420px;
                    background:white;
                    border-radius:16px;
                    padding:30px;
                    box-shadow:0 8px 30px rgba(0,0,0,0.10);
                "
            >

                <div
                    style="
                        text-align:center;
                        margin-bottom:25px;
                    "
                >

                    <div
                        style="
                            width:60px;
                            height:60px;
                            margin:0 auto 12px;
                            border-radius:14px;
                            background:#082f68;
                            color:white;
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            font-size:25px;
                            font-weight:bold;
                        "
                    >
                        AO
                    </div>

                    <h2
                        style="
                            margin:0;
                            color:#082f68;
                        "
                    >
                        APANI ONLINE SARKAR
                    </h2>

                    <p
                        style="
                            color:#667085;
                            margin:7px 0 0;
                        "
                    >
                        Admin Login
                    </p>

                </div>


                <div
                    id="adminLoginMessage"
                    style="
                        display:none;
                        padding:11px;
                        margin-bottom:15px;
                        border-radius:8px;
                        font-weight:bold;
                    "
                ></div>


                <form id="adminLoginForm">

                    <div
                        style="
                            margin-bottom:15px;
                        "
                    >

                        <label
                            style="
                                display:block;
                                margin-bottom:7px;
                                font-weight:bold;
                                color:#344054;
                            "
                        >
                            Admin Username
                        </label>

                        <input
                            type="text"
                            id="adminLoginUsername"
                            placeholder="Username"
                            autocomplete="username"
                            required
                            style="
                                width:100%;
                                padding:12px;
                                border:1px solid #d0d5dd;
                                border-radius:8px;
                                outline:none;
                                font-size:15px;
                                box-sizing:border-box;
                            "
                        >

                    </div>


                    <div
                        style="
                            margin-bottom:20px;
                        "
                    >

                        <label
                            style="
                                display:block;
                                margin-bottom:7px;
                                font-weight:bold;
                                color:#344054;
                            "
                        >
                            Admin Password
                        </label>

                        <input
                            type="password"
                            id="adminLoginPassword"
                            placeholder="Password"
                            autocomplete="current-password"
                            required
                            style="
                                width:100%;
                                padding:12px;
                                border:1px solid #d0d5dd;
                                border-radius:8px;
                                outline:none;
                                font-size:15px;
                                box-sizing:border-box;
                            "
                        >

                    </div>


                    <button
                        type="submit"
                        id="adminLoginButton"
                        style="
                            width:100%;
                            border:0;
                            background:#082f68;
                            color:white;
                            padding:13px;
                            border-radius:8px;
                            cursor:pointer;
                            font-size:15px;
                            font-weight:bold;
                        "
                    >
                        Admin Login
                    </button>


                </form>


                <div
                    style="
                        margin-top:18px;
                        text-align:center;
                        font-size:13px;
                        color:#667085;
                    "
                >

                    Default Login:
                    <b>admin</b> /
                    <b>admin123</b>

                </div>

            </div>

        </div>

    `;


    const loginForm =
        document.getElementById(
            "adminLoginForm"
        );


    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            handleAdminLogin
        );

    }

}


// ============================================================
// ADMIN LOGIN
// ============================================================

async function handleAdminLogin(
    event
) {

    event.preventDefault();


    const username =
        document
            .getElementById(
                "adminLoginUsername"
            )
            .value
            .trim();


    const password =
        document
            .getElementById(
                "adminLoginPassword"
            )
            .value;


    const button =
        document.getElementById(
            "adminLoginButton"
        );


    if (!username || !password) {

        showLoginMessage(
            "Username आणि Password भरा.",
            "error"
        );

        return;

    }


    button.disabled = true;

    button.textContent =
        "Login होत आहे...";


    try {

        const result =
            await apiRequest(
                "/api/admin/login",
                {
                    method: "POST",

                    body:
                        JSON.stringify({
                            username,
                            password
                        })

                }
            );


        if (
            result &&
            result.success
        ) {

            showLoginMessage(
                "Admin Login successful.",
                "success"
            );


            setTimeout(
                () => {

                    window.location.href =
                        "/admin/";

                },
                500
            );


            return;

        }


        throw new Error(
            result &&
            result.message
                ? result.message
                : "Login failed."
        );

    }

    catch (error) {

        console.error(
            "ADMIN LOGIN ERROR:",
            error
        );


        showLoginMessage(
            error.message ||
            "Admin Login करताना error आला.",
            "error"
        );


        button.disabled = false;

        button.textContent =
            "Admin Login";

    }

}


// ============================================================
// LOGIN MESSAGE
// ============================================================

function showLoginMessage(
    text,
    type = "error"
) {

    const element =
        document.getElementById(
            "adminLoginMessage"
        );


    if (!element) {

        return;

    }


    element.style.display =
        "block";


    element.textContent =
        text;


    if (type === "success") {

        element.style.background =
            "#ecfdf3";

        element.style.color =
            "#027a48";

    }

    else {

        element.style.background =
            "#fef3f2";

        element.style.color =
            "#b42318";

    }

}


// ============================================================
// SETUP EVENTS
// ============================================================

function setupEvents() {

    const logoutBtn =
        document.getElementById(
            "logoutBtn"
        );


    if (logoutBtn) {

        logoutBtn.addEventListener(
            "click",
            handleLogout
        );

    }


    const addPointsForm =
        document.getElementById(
            "addPointsForm"
        );


    if (addPointsForm) {

        addPointsForm.addEventListener(
            "submit",
            handleAddPoints
        );

    }


    const refreshCustomers =
        document.getElementById(
            "refreshCustomers"
        );


    if (refreshCustomers) {

        refreshCustomers.addEventListener(
            "click",
            loadCustomers
        );

    }


    const refreshRequests =
        document.getElementById(
            "refreshRequests"
        );


    if (refreshRequests) {

        refreshRequests.addEventListener(
            "click",
            loadWalletRequests
        );

    }


    const refreshAll =
        document.getElementById(
            "refreshAll"
        );


    if (refreshAll) {

        refreshAll.addEventListener(
            "click",
            loadAllData
        );

    }


    const customerSearch =
        document.getElementById(
            "customerSearch"
        );


    if (customerSearch) {

        customerSearch.addEventListener(
            "input",
            renderCustomers
        );

    }


    const requestSearch =
        document.getElementById(
            "requestSearch"
        );


    if (requestSearch) {

        requestSearch.addEventListener(
            "input",
            renderWalletRequests
        );

    }

}


// ============================================================
// LOAD ALL DATA
// ============================================================

async function loadAllData() {

    showMessage(
        "Data load होत आहे...",
        "info"
    );


    await Promise.allSettled([

        loadCustomers(),

        loadWalletRequests(),

        loadPendingCount()

    ]);


    hideMessage();

}


// ============================================================
// LOAD CUSTOMERS
// ============================================================

async function loadCustomers() {

    const tbody =
        document.getElementById(
            "customersTableBody"
        );


    if (tbody) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="text-align:center;"
                >
                    Customers Loading...
                </td>

            </tr>

        `;

    }


    try {

        const result =
            await apiRequest(
                "/api/admin/users",
                {
                    method: "GET"
                }
            );


        if (
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Customers load failed."
            );

        }


        customers =
            Array.isArray(
                result.users
            )
                ? result.users
                : [];


        updateCustomerCount();

        renderCustomers();


        console.log(
            "Customers Loaded:",
            customers.length
        );

    }

    catch (error) {

        console.error(
            "LOAD CUSTOMERS ERROR:",
            error
        );


        if (
            error.status === 401
        ) {

            showAdminLogin();

            return;

        }


        if (tbody) {

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="5"
                        style="
                            text-align:center;
                            color:#b42318;
                        "
                    >

                        Customers load झाले नाहीत.

                        <br>

                        ${escapeHtml(
                            error.message || ""
                        )}

                    </td>

                </tr>

            `;

        }

    }

}


// ============================================================
// UPDATE CUSTOMER COUNT
// ============================================================

function updateCustomerCount() {

    const element =
        document.getElementById(
            "customerCount"
        );


    if (element) {

        element.textContent =
            customers.length;

    }

}


// ============================================================
// RENDER CUSTOMERS
// ============================================================

function renderCustomers() {

    const tbody =
        document.getElementById(
            "customersTableBody"
        );


    if (!tbody) {

        return;

    }


    const searchElement =
        document.getElementById(
            "customerSearch"
        );


    const search =
        searchElement
            ? searchElement.value
                .trim()
                .toLowerCase()
            : "";


    const filtered =
        customers.filter(
            (user) => {

                const id =
                    String(
                        user.id || ""
                    ).toLowerCase();


                const mobile =
                    String(
                        user.mobile || ""
                    ).toLowerCase();


                return (
                    !search ||
                    id.includes(search) ||
                    mobile.includes(search)
                );

            }
        );


    if (filtered.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="
                        text-align:center;
                        padding:25px;
                    "
                >
                    Customer सापडला नाही.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        filtered
            .map(
                (user) => {

                    return `

                        <tr>

                            <td>
                                ${escapeHtml(
                                    user.id
                                )}
                            </td>

                            <td>
                                ${escapeHtml(
                                    user.mobile
                                )}
                            </td>

                            <td>
                                <b>
                                    ${escapeHtml(
                                        user.wallet || 0
                                    )}
                                </b>
                            </td>

                            <td>
                                ${formatDate(
                                    user.created_at
                                )}
                            </td>

                            <td>

                                <button
                                    type="button"
                                    class="view-user-btn"
                                    onclick="viewCustomer(${Number(user.id)})"
                                >
                                    View
                                </button>

                            </td>

                        </tr>

                    `;

                }
            )
            .join("");

}


// ============================================================
// VIEW CUSTOMER
// ============================================================

async function viewCustomer(
    userId
) {

    try {

        const result =
            await apiRequest(
                `/api/admin/users/${userId}`,
                {
                    method: "GET"
                }
            );


        if (
            !result ||
            !result.success ||
            !result.user
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Customer details मिळाले नाहीत."
            );

        }


        const user =
            result.user;


        alert(
            "Customer Details\n\n" +

            "Customer ID: " +
            user.id +

            "\n" +

            "Mobile: " +
            user.mobile +

            "\n" +

            "Wallet Points: " +
            user.wallet +

            "\n" +

            "Created: " +
            formatDate(
                user.created_at
            )
        );

    }

    catch (error) {

        console.error(
            "VIEW CUSTOMER ERROR:",
            error
        );


        showMessage(
            error.message ||
            "Customer details मिळाले नाहीत.",
            "error"
        );

    }

}


// ============================================================
// LOAD WALLET REQUESTS
// ============================================================

async function loadWalletRequests() {

    const tbody =
        document.getElementById(
            "walletRequestsTableBody"
        );


    if (tbody) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    style="text-align:center;"
                >
                    Wallet Requests Loading...
                </td>

            </tr>

        `;

    }


    try {

        const result =
            await apiRequest(
                "/api/admin/wallet-requests",
                {
                    method: "GET"
                }
            );


        if (
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Wallet Requests load failed."
            );

        }


        walletRequests =
            Array.isArray(
                result.requests
            )
                ? result.requests
                : [];


        renderWalletRequests();

        updatePendingCountFromRequests();


        console.log(
            "Wallet Requests Loaded:",
            walletRequests.length
        );

    }

    catch (error) {

        console.error(
            "LOAD WALLET REQUESTS ERROR:",
            error
        );


        if (
            error.status === 401
        ) {

            showAdminLogin();

            return;

        }


        if (tbody) {

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="9"
                        style="
                            text-align:center;
                            color:#b42318;
                        "
                    >

                        Wallet Requests load झाल्या नाहीत.

                        <br>

                        ${escapeHtml(
                            error.message || ""
                        )}

                    </td>

                </tr>

            `;

        }

    }

}


// ============================================================
// LOAD PENDING COUNT
// ============================================================

async function loadPendingCount() {

    try {

        const result =
            await apiRequest(
                "/api/admin/wallet-requests/pending-count",
                {
                    method: "GET"
                }
            );


        const element =
            document.getElementById(
                "pendingCount"
            );


        if (element) {

            element.textContent =
                result &&
                result.success
                    ? Number(
                        result.count || 0
                    )
                    : 0;

        }

    }

    catch (error) {

        console.error(
            "PENDING COUNT ERROR:",
            error
        );

    }

}


// ============================================================
// UPDATE PENDING COUNT
// ============================================================

function updatePendingCountFromRequests() {

    const element =
        document.getElementById(
            "pendingCount"
        );


    if (!element) {

        return;

    }


    const count =
        walletRequests.filter(
            request =>
                String(
                    request.status
                ).toLowerCase() ===
                "pending"
        ).length;


    element.textContent =
        count;

}


// ============================================================
// RENDER WALLET REQUESTS
// ============================================================

function renderWalletRequests() {

    const tbody =
        document.getElementById(
            "walletRequestsTableBody"
        );


    if (!tbody) {

        return;

    }


    const searchElement =
        document.getElementById(
            "requestSearch"
        );


    const search =
        searchElement
            ? searchElement.value
                .trim()
                .toLowerCase()
            : "";


    const filtered =
        walletRequests.filter(
            (request) => {

                const id =
                    String(
                        request.id || ""
                    ).toLowerCase();


                const userId =
                    String(
                        request.user_id || ""
                    ).toLowerCase();


                const mobile =
                    String(
                        request.mobile || ""
                    ).toLowerCase();


                const amount =
                    String(
                        request.amount || ""
                    ).toLowerCase();


                const utr =
                    String(
                        request.utr || ""
                    ).toLowerCase();


                const status =
                    String(
                        request.status || ""
                    ).toLowerCase();


                return (
                    !search ||
                    id.includes(search) ||
                    userId.includes(search) ||
                    mobile.includes(search) ||
                    amount.includes(search) ||
                    utr.includes(search) ||
                    status.includes(search)
                );

            }
        );


    if (filtered.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    style="
                        text-align:center;
                        padding:25px;
                    "
                >
                    Wallet Request सापडली नाही.
                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        filtered
            .map(
                (request) => {

                    const status =
                        String(
                            request.status || ""
                        ).toLowerCase();


                    let statusClass =
                        "status-pending";


                    if (
                        status === "approved"
                    ) {

                        statusClass =
                            "status-approved";

                    }

                    else if (
                        status === "rejected"
                    ) {

                        statusClass =
                            "status-rejected";

                    }


                    let actionHtml =
                        "";


                    if (
                        status === "pending"
                    ) {

                        actionHtml = `

                            <button
                                type="button"
                                class="approve-request-btn"
                                onclick="approveRequest(${Number(request.id)})"
                            >
                                Approve
                            </button>

                            <button
                                type="button"
                                class="reject-request-btn"
                                onclick="rejectRequest(${Number(request.id)})"
                            >
                                Reject
                            </button>

                        `;

                    }

                    else {

                        actionHtml = `

                            <span
                                style="
                                    color:#667085;
                                    font-weight:bold;
                                "
                            >
                                Completed
                            </span>

                        `;

                    }


                    return `

                        <tr>

                            <td>
                                ${escapeHtml(
                                    request.id
                                )}
                            </td>

                            <td>
                                ${escapeHtml(
                                    request.user_id
                                )}
                            </td>

                            <td>
                                ${escapeHtml(
                                    request.mobile
                                )}
                            </td>

                            <td>
                                <b>
                                    ₹${escapeHtml(
                                        request.amount
                                    )}
                                </b>
                            </td>

                            <td>
                                ${escapeHtml(
                                    request.utr
                                )}
                            </td>

                            <td>

                                <b
                                    class="${statusClass}"
                                >
                                    ${escapeHtml(
                                        status.toUpperCase()
                                    )}
                                </b>

                            </td>

                            <td>
                                ${formatDate(
                                    request.created_at
                                )}
                            </td>

                            <td>
                                ${formatDate(
                                    request.verified_at
                                )}
                            </td>

                            <td>
                                ${actionHtml}
                            </td>

                        </tr>

                    `;

                }
            )
            .join("");

}


// ============================================================
// APPROVE REQUEST
// ============================================================

async function approveRequest(
    requestId
) {

    const request =
        walletRequests.find(
            item =>
                Number(item.id) ===
                Number(requestId)
        );


    if (!request) {

        showMessage(
            "Request सापडली नाही.",
            "error"
        );

        return;

    }


    const confirmed =
        confirm(
            "Wallet Request Approve करायची आहे का?\n\n" +

            "Request ID: " +
            request.id +

            "\n" +

            "Customer ID: " +
            request.user_id +

            "\n" +

            "Mobile: " +
            request.mobile +

            "\n" +

            "Amount: ₹" +
            request.amount +

            "\n" +

            "UTR: " +
            request.utr
        );


    if (!confirmed) {

        return;

    }


    try {

        showMessage(
            "Request approve होत आहे...",
            "info"
        );


        const result =
            await apiRequest(
                `/api/admin/wallet-requests/${requestId}/approve`,
                {
                    method: "POST",

                    body:
                        JSON.stringify({})
                }
            );


        if (
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Approve failed."
            );

        }


        showMessage(
            "Wallet मध्ये ₹" +
            result.amount +
            " successfully add झाले. Wallet: " +
            result.wallet,
            "success"
        );


        await loadAllData();

    }

    catch (error) {

        console.error(
            "APPROVE REQUEST ERROR:",
            error
        );


        showMessage(
            error.message ||
            "Request approve करताना error आला.",
            "error"
        );

    }

}


// ============================================================
// REJECT REQUEST
// ============================================================

async function rejectRequest(
    requestId
) {

    const request =
        walletRequests.find(
            item =>
                Number(item.id) ===
                Number(requestId)
        );


    if (!request) {

        showMessage(
            "Request सापडली नाही.",
            "error"
        );

        return;

    }


    const confirmed =
        confirm(
            "ही Wallet Request Reject करायची आहे का?\n\n" +

            "Request ID: " +
            request.id +

            "\n" +

            "Customer ID: " +
            request.user_id +

            "\n" +

            "Amount: ₹" +
            request.amount +

            "\n" +

            "UTR: " +
            request.utr
        );


    if (!confirmed) {

        return;

    }


    try {

        showMessage(
            "Request reject होत आहे...",
            "info"
        );


        const result =
            await apiRequest(
                `/api/admin/wallet-requests/${requestId}/reject`,
                {
                    method: "POST",

                    body:
                        JSON.stringify({})
                }
            );


        if (
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Reject failed."
            );

        }


        showMessage(
            "Wallet Request reject केली.",
            "success"
        );


        await loadAllData();

    }

    catch (error) {

        console.error(
            "REJECT REQUEST ERROR:",
            error
        );


        showMessage(
            error.message ||
            "Request reject करताना error आला.",
            "error"
        );

    }

}


// ============================================================
// ADD MANUAL POINTS
// ============================================================

async function handleAddPoints(
    event
) {

    event.preventDefault();


    const userIdElement =
        document.getElementById(
            "userId"
        );


    const pointsElement =
        document.getElementById(
            "points"
        );


    const userId =
        Number(
            userIdElement
                ? userIdElement.value
                : 0
        );


    const points =
        Number(
            pointsElement
                ? pointsElement.value
                : 0
        );


    if (
        !Number.isInteger(userId) ||
        userId <= 0
    ) {

        showMessage(
            "योग्य Customer ID द्या.",
            "error"
        );

        return;

    }


    if (
        !Number.isInteger(points) ||
        points <= 0
    ) {

        showMessage(
            "योग्य Points द्या.",
            "error"
        );

        return;

    }


    const user =
        customers.find(
            customer =>
                Number(customer.id) ===
                userId
        );


    let confirmText =
        "Customer ID: " +
        userId +

        "\n" +

        "Points: " +
        points;


    if (user) {

        confirmText +=
            "\nMobile: " +
            user.mobile +

            "\nCurrent Wallet: " +
            user.wallet;

    }


    confirmText +=
        "\n\nPoints Add करायचे आहेत का?";


    if (!confirm(confirmText)) {

        return;

    }


    try {

        showMessage(
            "Points add होत आहेत...",
            "info"
        );


        const result =
            await apiRequest(
                "/api/admin/add-points",
                {
                    method: "POST",

                    body:
                        JSON.stringify({
                            userId,
                            points
                        })
                }
            );


        if (
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "Points add failed."
            );

        }


        showMessage(
            result.message +
            " | Customer: " +
            result.mobile +
            " | Wallet: " +
            result.wallet,
            "success"
        );


        if (userIdElement) {

            userIdElement.value = "";

        }


        if (pointsElement) {

            pointsElement.value = "";

        }


        await loadCustomers();

    }

    catch (error) {

        console.error(
            "ADD POINTS ERROR:",
            error
        );


        showMessage(
            error.message ||
            "Points add करताना error आला.",
            "error"
        );

    }

}


// ============================================================
// LOGOUT
// ============================================================

async function handleLogout() {

    const confirmed =
        confirm(
            "Admin Logout करायचे आहे का?"
        );


    if (!confirmed) {

        return;

    }


    const button =
        document.getElementById(
            "logoutBtn"
        );


    if (button) {

        button.disabled = true;

        button.textContent =
            "Logging out...";

    }


    try {

        const result =
            await apiRequest(
                "/api/admin/logout",
                {
                    method: "POST",

                    body:
                        JSON.stringify({})
                }
            );


        if (
            result &&
            result.success
        ) {

            window.location.href =
                "/admin/";

            return;

        }


        throw new Error(
            result &&
            result.message
                ? result.message
                : "Logout failed."
        );

    }

    catch (error) {

        console.error(
            "ADMIN LOGOUT ERROR:",
            error
        );


        if (button) {

            button.disabled = false;

            button.textContent =
                "Logout";

        }


        showMessage(
            error.message ||
            "Logout करताना error आला.",
            "error"
        );

    }

}


// ============================================================
// MESSAGE
// ============================================================

function showMessage(
    text,
    type = "info"
) {

    const element =
        document.getElementById(
            "message"
        );


    if (!element) {

        return;

    }


    element.style.display =
        "block";


    element.textContent =
        text;


    if (type === "success") {

        element.style.background =
            "#ecfdf3";

        element.style.color =
            "#027a48";

        element.style.border =
            "1px solid #abefc6";

    }

    else if (type === "error") {

        element.style.background =
            "#fef3f2";

        element.style.color =
            "#b42318";

        element.style.border =
            "1px solid #fecdca";

    }

    else {

        element.style.background =
            "#eff8ff";

        element.style.color =
            "#175cd3";

        element.style.border =
            "1px solid #b2ddff";

    }


    clearTimeout(
        window.adminMessageTimer
    );


    window.adminMessageTimer =
        setTimeout(
            () => {

                hideMessage();

            },
            5000
        );

}


// ============================================================
// HIDE MESSAGE
// ============================================================

function hideMessage() {

    const element =
        document.getElementById(
            "message"
        );


    if (element) {

        element.style.display =
            "none";

    }

}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHtml(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


// ============================================================
// DATE FORMAT
// ============================================================

function formatDate(
    value
) {

    if (!value) {

        return "-";

    }


    try {

        const date =
            new Date(
                String(value)
                    .replace(
                        " ",
                        "T"
                    ) +
                "Z"
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return escapeHtml(
                value
            );

        }


        return date.toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }

    catch (error) {

        return escapeHtml(
            value
        );

    }

}


// ============================================================
// GLOBAL FUNCTIONS
// ============================================================

window.viewCustomer =
    viewCustomer;

window.approveRequest =
    approveRequest;

window.rejectRequest =
    rejectRequest;


// ============================================================
// END
// ============================================================

console.log(
    "APANI ONLINE SARKAR ADMIN JS READY"
);