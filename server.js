// ============================================================
// APANI ONLINE SARKAR
// COMPLETE SERVER.JS
// CUSTOMER + ADMIN + WALLET + SERVICES
// FARMER ID PDF DOWNLOAD PAYMENT
// LIVE DEVELOPMENT MODE
// AUTO HTML / CSS / JS RELOAD
// RENDER DEPLOYMENT READY
// ============================================================

const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const app = express();


// ============================================================
// SERVER CONFIGURATION
// ============================================================

// Render PORT automatically provides PORT.
// Local computer वर 3000 वापरेल.
const PORT = Number(
    process.env.PORT || 3000
);

// Render ला बाहेरून access करण्यासाठी
// 0.0.0.0 वर listen करणे आवश्यक आहे.
const HOST = "0.0.0.0";

const IS_PRODUCTION =
    process.env.NODE_ENV === "production";

const ROOT_DIR = __dirname;

const PUBLIC_DIR =
    path.join(
        ROOT_DIR,
        "public"
    );

const DB_PATH =
    path.join(
        ROOT_DIR,
        "apani-online.db"
    );


// ============================================================
// DATABASE
// ============================================================

const db =
    new Database(DB_PATH);

db.pragma("journal_mode = WAL");


// ============================================================
// USERS TABLE
// ============================================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS users (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        mobile TEXT UNIQUE NOT NULL,

        password TEXT NOT NULL,

        wallet INTEGER DEFAULT 0,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP

    )
`).run();


// ============================================================
// WALLET REQUESTS
// ============================================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS wallet_requests (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        user_id INTEGER NOT NULL,

        amount INTEGER NOT NULL,

        utr TEXT NOT NULL,

        status TEXT DEFAULT 'pending',

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        verified_at DATETIME,

        FOREIGN KEY(user_id)
            REFERENCES users(id)

    )
`).run();


// ============================================================
// WALLET TRANSACTIONS
// ============================================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS wallet_transactions (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        user_id INTEGER NOT NULL,

        type TEXT NOT NULL,

        amount INTEGER NOT NULL,

        description TEXT,

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY(user_id)
            REFERENCES users(id)

    )
`).run();


// ============================================================
// ADMINS
// ============================================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS admins (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        username TEXT UNIQUE NOT NULL,

        password TEXT NOT NULL

    )
`).run();


// ============================================================
// DEFAULT ADMIN
// ============================================================

const adminExists =
    db.prepare(`
        SELECT id
        FROM admins
        WHERE username = ?
    `).get("admin");


if (!adminExists) {

    const adminPassword =
        bcrypt.hashSync(
            "admin123",
            10
        );

    db.prepare(`
        INSERT INTO admins
        (
            username,
            password
        )
        VALUES (?, ?)
    `).run(
        "admin",
        adminPassword
    );

    console.log(
        "Default admin created."
    );
}


// ============================================================
// SERVICES
// ============================================================

const SERVICES = {

    aadhaar: {

        name: "Aadhaar Service",

        cost: 20,

        page: "/services/aadhaar/"

    },

    pan: {

        name: "PAN Card Service",

        cost: 20,

        page: "/services/pan/"

    },

    voter: {

        name: "Voter ID Service",

        cost: 20,

        page: "/services/voter/"

    },

    ncmc: {

        name: "NCMC Card Service",

        cost: 20,

        page: "/services/ncmc/"

    },

    abha: {

        name: "ABHA Card Service",

        cost: 20,

        page: "/services/abha/"

    },

    "farmer-id": {

        name: "Farmer ID Service",

        cost: 20,

        page: "/services/farmer-id/"

    },

    "maha-id": {

        name: "Maha ID Card Service",

        cost: 20,

        page: "/services/maha-id/"

    }

};


// ============================================================
// BODY PARSER
// ============================================================

app.use(
    express.json({
        limit: "20mb"
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "20mb"
    })
);


// ============================================================
// NO CACHE
// ============================================================

app.use(
    (req, res, next) => {

        res.setHeader(
            "Cache-Control",
            "no-store, no-cache, must-revalidate, proxy-revalidate"
        );

        res.setHeader(
            "Pragma",
            "no-cache"
        );

        res.setHeader(
            "Expires",
            "0"
        );

        res.setHeader(
            "Surrogate-Control",
            "no-store"
        );

        next();

    }
);


// ============================================================
// SESSION
// ============================================================

// Local = secure false
// Render HTTPS = secure true
const SESSION_SECURE =
    IS_PRODUCTION;


app.set(
    "trust proxy",
    1
);


app.use(
    session({

        secret:
            process.env.SESSION_SECRET ||
            "APANI_ONLINE_SARKAR_SECRET_2026_CHANGE_ME",

        resave: false,

        saveUninitialized: false,

        cookie: {

            httpOnly: true,

            sameSite: "lax",

            secure:
                SESSION_SECURE,

            maxAge:
                24 * 60 * 60 * 1000

        }

    })
);


// ============================================================
// CUSTOMER LOGIN CHECK
// ============================================================

function requireLogin(
    req,
    res,
    next
) {

    if (!req.session.userId) {

        return res.status(401).json({

            success: false,

            message:
                "कृपया आधी Login करा.",

            loginRequired:
                true,

            redirect:
                "/login/"

        });

    }

    next();

}


// ============================================================
// SERVICE LOGIN CHECK
// ============================================================

function requireServiceLogin(
    req,
    res,
    next
) {

    if (!req.session.userId) {

        return res.redirect(
            "/login/"
        );

    }

    next();

}


// ============================================================
// ADMIN CHECK
// ============================================================

function requireAdmin(
    req,
    res,
    next
) {

    if (!req.session.adminId) {

        return res.status(401).json({

            success: false,

            message:
                "Admin Login आवश्यक आहे.",

            loginRequired:
                true,

            redirect:
                "/admin/"

        });

    }

    next();

}


// ============================================================
// LIVE RELOAD
// ============================================================

const liveReloadClients =
    new Set();

let liveVersion =
    Date.now();


// ============================================================
// LIVE RELOAD SSE
// ============================================================

app.get(
    "/__live-reload",
    (req, res) => {

        // Production Render वर live reload आवश्यक नाही.
        // त्यामुळे connection बंद.
        if (IS_PRODUCTION) {

            return res.status(404).end();

        }


        res.setHeader(
            "Content-Type",
            "text/event-stream"
        );

        res.setHeader(
            "Cache-Control",
            "no-cache, no-store, must-revalidate"
        );

        res.setHeader(
            "Connection",
            "keep-alive"
        );

        res.setHeader(
            "X-Accel-Buffering",
            "no"
        );

        res.flushHeaders();

        res.write(
            "data: connected\n\n"
        );

        liveReloadClients.add(
            res
        );


        const keepAlive =
            setInterval(
                () => {

                    try {

                        res.write(
                            ": keep-alive\n\n"
                        );

                    }
                    catch (error) {

                        clearInterval(
                            keepAlive
                        );

                        liveReloadClients.delete(
                            res
                        );

                    }

                },
                15000
            );


        req.on(
            "close",
            () => {

                clearInterval(
                    keepAlive
                );

                liveReloadClients.delete(
                    res
                );

            }
        );

    }
);


// ============================================================
// LIVE RELOAD JS
// ============================================================

app.get(
    "/__live-reload.js",
    (req, res) => {

        if (IS_PRODUCTION) {

            return res.status(404).end();

        }


        res.setHeader(
            "Content-Type",
            "application/javascript; charset=utf-8"
        );

        res.setHeader(
            "Cache-Control",
            "no-store, no-cache, must-revalidate"
        );


        res.send(`

(function () {

    console.log(
        "========================================"
    );

    console.log(
        "APANI ONLINE SARKAR - LIVE RELOAD ACTIVE"
    );

    console.log(
        "========================================"
    );

    let reloading = false;

    const live =
        new EventSource(
            "/__live-reload"
        );


    live.onopen =
        function () {

            console.log(
                "LIVE RELOAD CONNECTED"
            );

        };


    live.onmessage =
        function (event) {

            if (
                event.data === "reload" &&
                !reloading
            ) {

                reloading = true;

                console.log(
                    "CHANGE DETECTED - PAGE RELOADING"
                );


                setTimeout(
                    function () {

                        window.location.reload();

                    },
                    100
                );

            }

        };


    live.onerror =
        function () {

            console.log(
                "LIVE RELOAD CONNECTION ERROR - RETRYING..."
            );

        };

})();

        `);

    }
);


// ============================================================
// SEND HTML FILE
// ============================================================

function sendHtmlFile(
    res,
    filePath
) {

    try {

        if (
            !fs.existsSync(
                filePath
            )
        ) {

            return res.status(404).send(`
<!DOCTYPE html>

<html lang="mr">

<head>

<meta charset="UTF-8">

<meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
>

<title>Page Not Found</title>

<style>

body {

    margin: 0;

    font-family:
        Arial,
        "Noto Sans Devanagari",
        sans-serif;

    background:
        #f5f8fc;

    color:
        #082f68;

    text-align:
        center;

    padding-top:
        100px;

}

h1 {

    font-size:
        70px;

    margin:
        0 0 10px;

}

h2 {

    margin-bottom:
        10px;

}

a {

    display:
        inline-block;

    margin-top:
        20px;

    padding:
        12px 25px;

    background:
        #082f68;

    color:
        white;

    text-decoration:
        none;

    border-radius:
        7px;

}

</style>

</head>

<body>

<h1>404</h1>

<h2>Page सापडले नाही</h2>

<p>
Page उपलब्ध नाही.
</p>

<a href="/home/">
← Home Page
</a>

</body>

</html>
            `);

        }


        let html =
            fs.readFileSync(
                filePath,
                "utf8"
            );


        // ----------------------------------------------------
        // LIVE RELOAD ONLY IN DEVELOPMENT
        // ----------------------------------------------------

        if (
            !IS_PRODUCTION &&
            !html.includes(
                "/__live-reload.js"
            )
        ) {

            const liveScript = `
<script src="/__live-reload.js?v=${liveVersion}"></script>
`;


            if (
                html
                    .toLowerCase()
                    .includes(
                        "</body>"
                    )
            ) {

                html =
                    html.replace(
                        /<\/body>/i,
                        liveScript +
                        "</body>"
                    );

            }
            else {

                html +=
                    liveScript;

            }

        }


        res.setHeader(
            "Content-Type",
            "text/html; charset=utf-8"
        );

        res.send(
            html
        );

    }
    catch (error) {

        console.error(
            "HTML SEND ERROR:",
            error
        );

        res.status(500).send(
            "HTML file load error."
        );

    }

}


// ============================================================
// HOME
// ============================================================

app.get(
    "/",
    (req, res) => {

        sendHtmlFile(
            res,

            path.join(
                PUBLIC_DIR,
                "home",
                "index.html"
            )
        );

    }
);


app.get(
    "/home/",
    (req, res) => {

        sendHtmlFile(
            res,

            path.join(
                PUBLIC_DIR,
                "home",
                "index.html"
            )
        );

    }
);


// ============================================================
// LOGIN PAGE
// ============================================================

app.get(
    [
        "/login",
        "/login/"
    ],
    (req, res) => {

        sendHtmlFile(
            res,

            path.join(
                PUBLIC_DIR,
                "login",
                "index.html"
            )
        );

    }
);


// ============================================================
// REGISTER PAGE
// ============================================================

app.get(
    [
        "/register",
        "/register/"
    ],
    (req, res) => {

        sendHtmlFile(
            res,

            path.join(
                PUBLIC_DIR,
                "register",
                "register.html"
            )
        );

    }
);


// ============================================================
// ADMIN PAGE
// ============================================================

app.get(
    [
        "/admin",
        "/admin/"
    ],
    (req, res) => {

        sendHtmlFile(
            res,

            path.join(
                PUBLIC_DIR,
                "admin",
                "index.html"
            )
        );

    }
);


// ============================================================
// DASHBOARD
// ============================================================

app.get(
    [
        "/dashboard",
        "/dashboard/"
    ],
    (req, res) => {

        res.redirect(
            "/home/"
        );

    }
);


// ============================================================
// SESSION CHECK
// ============================================================

app.get(
    "/api/session-check",
    (req, res) => {

        res.json({

            success: true,

            loggedIn:
                !!req.session.userId,

            userId:
                req.session.userId ||
                null,

            adminId:
                req.session.adminId ||
                null

        });

    }
);


// ============================================================
// REGISTER API
// ============================================================

app.post(
    "/api/register",
    async (req, res) => {

        try {

            const mobile =
                String(
                    req.body.mobile || ""
                ).trim();

            const password =
                String(
                    req.body.password || ""
                );


            if (
                !/^[0-9]{10}$/.test(
                    mobile
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "कृपया 10 अंकी Mobile Number टाका."

                });

            }


            if (
                password.length < 6
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Password कमीत कमी 6 अक्षरांचा असावा."

                });

            }


            const existingUser =
                db.prepare(`
                    SELECT id
                    FROM users
                    WHERE mobile = ?
                `).get(
                    mobile
                );


            if (existingUser) {

                return res.status(400).json({

                    success: false,

                    message:
                        "या Mobile Number वर Account आधीपासून आहे."

                });

            }


            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );


            const result =
                db.prepare(`
                    INSERT INTO users
                    (
                        mobile,
                        password,
                        wallet
                    )
                    VALUES (?, ?, 0)
                `).run(
                    mobile,
                    hashedPassword
                );


            req.session.regenerate(
                (sessionError) => {

                    if (sessionError) {

                        console.error(
                            "REGISTER SESSION ERROR:",
                            sessionError
                        );

                        return res.status(500).json({

                            success: false,

                            message:
                                "Login session तयार करताना error आला."

                        });

                    }


                    req.session.userId =
                        Number(
                            result.lastInsertRowid
                        );


                    req.session.save(
                        (saveError) => {

                            if (saveError) {

                                console.error(
                                    "REGISTER SESSION SAVE ERROR:",
                                    saveError
                                );

                                return res.status(500).json({

                                    success: false,

                                    message:
                                        "Login session save करताना error आला."

                                });

                            }


                            return res.json({

                                success: true,

                                message:
                                    "Account तयार झाले आणि Login झाले.",

                                wallet:
                                    0,

                                redirect:
                                    "/home/"

                            });

                        }
                    );

                }
            );

        }
        catch (error) {

            console.error(
                "REGISTER ERROR:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Account तयार करताना error आला."

            });

        }

    }
);


// ============================================================
// LOGIN
// ============================================================

app.post(
    "/api/login",
    async (req, res) => {

        try {

            const mobile =
                String(
                    req.body.mobile || ""
                ).trim();

            const password =
                String(
                    req.body.password || ""
                );


            if (
                !mobile ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Mobile Number आणि Password भरा."

                });

            }


            const user =
                db.prepare(`
                    SELECT *
                    FROM users
                    WHERE mobile = ?
                `).get(
                    mobile
                );


            if (!user) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Mobile Number किंवा Password चुकीचा आहे."

                });

            }


            const validPassword =
                await bcrypt.compare(
                    password,
                    user.password
                );


            if (!validPassword) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Mobile Number किंवा Password चुकीचा आहे."

                });

            }


            req.session.regenerate(
                (sessionError) => {

                    if (sessionError) {

                        console.error(
                            "LOGIN SESSION ERROR:",
                            sessionError
                        );

                        return res.status(500).json({

                            success: false,

                            message:
                                "Login session तयार करताना error आला."

                        });

                    }


                    req.session.userId =
                        Number(
                            user.id
                        );


                    req.session.save(
                        (saveError) => {

                            if (saveError) {

                                console.error(
                                    "LOGIN SESSION SAVE ERROR:",
                                    saveError
                                );

                                return res.status(500).json({

                                    success: false,

                                    message:
                                        "Login session save करताना error आला."

                                });

                            }


                            return res.json({

                                success: true,

                                message:
                                    "Login successful.",

                                wallet:
                                    user.wallet,

                                redirect:
                                    "/home/"

                            });

                        }
                    );

                }
            );

        }
        catch (error) {

            console.error(
                "LOGIN ERROR:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Login करताना error आला."

            });

        }

    }
);


// ============================================================
// LOGOUT
// ============================================================

app.post(
    "/api/logout",
    (req, res) => {

        req.session.destroy(
            (error) => {

                if (error) {

                    return res.status(500).json({

                        success: false,

                        message:
                            "Logout करताना error आला."

                    });

                }


                res.json({

                    success: true,

                    message:
                        "Logout झाले.",

                    redirect:
                        "/login/"

                });

            }
        );

    }
);


// ============================================================
// CURRENT USER
// ============================================================

app.get(
    "/api/me",
    requireLogin,
    (req, res) => {

        const user =
            db.prepare(`
                SELECT
                    id,
                    mobile,
                    wallet,
                    created_at
                FROM users
                WHERE id = ?
            `).get(
                req.session.userId
            );


        if (!user) {

            return res.status(404).json({

                success: false,

                message:
                    "User सापडला नाही."

            });

        }


        res.json({

            success: true,

            user

        });

    }
);


// ============================================================
// WALLET
// ============================================================

app.get(
    "/api/wallet",
    requireLogin,
    (req, res) => {

        const user =
            db.prepare(`
                SELECT wallet
                FROM users
                WHERE id = ?
            `).get(
                req.session.userId
            );


        if (!user) {

            return res.status(404).json({

                success: false,

                message:
                    "User सापडला नाही."

            });

        }


        res.json({

            success: true,

            wallet:
                Number(
                    user.wallet
                )

        });

    }
);


// ============================================================
// ADD MONEY REQUEST
// ============================================================

app.post(
    "/api/wallet/add-request",
    requireLogin,
    (req, res) => {

        try {

            const amount =
                Number(
                    req.body.amount
                );

            const utr =
                String(
                    req.body.utr || ""
                ).trim();


            if (
                !Number.isInteger(amount) ||
                amount < 200
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "किमान ₹200 Add Money करा."

                });

            }


            if (
                utr.length < 6
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "कृपया योग्य UTR / Transaction Number टाका."

                });

            }


            const existingUTR =
                db.prepare(`
                    SELECT id
                    FROM wallet_requests
                    WHERE utr = ?
                `).get(
                    utr
                );


            if (existingUTR) {

                return res.status(400).json({

                    success: false,

                    message:
                        "हा UTR Number आधीच वापरला आहे."

                });

            }


            const result =
                db.prepare(`
                    INSERT INTO wallet_requests
                    (
                        user_id,
                        amount,
                        utr,
                        status
                    )
                    VALUES (?, ?, ?, 'pending')
                `).run(
                    req.session.userId,
                    amount,
                    utr
                );


            res.json({

                success: true,

                message:
                    "Add Money Request Admin कडे पाठवली आहे.",

                requestId:
                    Number(
                        result.lastInsertRowid
                    ),

                status:
                    "pending"

            });

        }
        catch (error) {

            console.error(
                "ADD MONEY REQUEST ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Add Money Request करताना error आला."

            });

        }

    }
);


// ============================================================
// WALLET REQUEST HISTORY
// ============================================================

app.get(
    "/api/wallet/requests",
    requireLogin,
    (req, res) => {

        try {

            const requests =
                db.prepare(`
                    SELECT
                        id,
                        amount,
                        utr,
                        status,
                        created_at,
                        verified_at
                    FROM wallet_requests
                    WHERE user_id = ?
                    ORDER BY id DESC
                `).all(
                    req.session.userId
                );


            res.json({

                success: true,

                requests

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Wallet request history मिळाली नाही."

            });

        }

    }
);


// ============================================================
// TRANSACTION HISTORY
// ============================================================

app.get(
    "/api/wallet/transactions",
    requireLogin,
    (req, res) => {

        try {

            const transactions =
                db.prepare(`
                    SELECT
                        id,
                        type,
                        amount,
                        description,
                        created_at
                    FROM wallet_transactions
                    WHERE user_id = ?
                    ORDER BY id DESC
                `).all(
                    req.session.userId
                );


            res.json({

                success: true,

                transactions

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Transaction history मिळाली नाही."

            });

        }

    }
);


// ============================================================
// USE SERVICE
// ============================================================

app.post(
    "/api/service/use",
    requireLogin,
    (req, res) => {

        try {

            const serviceKey =
                String(
                    req.body.service || ""
                ).trim();


            const service =
                SERVICES[
                    serviceKey
                ];


            if (!service) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Service उपलब्ध नाही."

                });

            }


            const user =
                db.prepare(`
                    SELECT
                        id,
                        wallet
                    FROM users
                    WHERE id = ?
                `).get(
                    req.session.userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Customer सापडला नाही."

                });

            }


            if (
                Number(user.wallet) <
                service.cost
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        `Wallet मध्ये पुरेसे points नाहीत. ${service.cost} points आवश्यक आहेत.`,

                    wallet:
                        Number(
                            user.wallet
                        ),

                    required:
                        service.cost

                });

            }


            const transaction =
                db.transaction(
                    () => {

                        db.prepare(`
                            UPDATE users
                            SET wallet =
                                wallet - ?
                            WHERE id = ?
                            AND wallet >= ?
                        `).run(
                            service.cost,
                            user.id,
                            service.cost
                        );


                        db.prepare(`
                            INSERT INTO wallet_transactions
                            (
                                user_id,
                                type,
                                amount,
                                description
                            )
                            VALUES
                            (
                                ?,
                                'debit',
                                ?,
                                ?
                            )
                        `).run(
                            user.id,
                            service.cost,
                            service.name
                        );

                    }
                );


            transaction();


            const updatedUser =
                db.prepare(`
                    SELECT wallet
                    FROM users
                    WHERE id = ?
                `).get(
                    user.id
                );


            res.json({

                success: true,

                message:
                    `${service.name} साठी ${service.cost} points deduct झाले.`,

                service:
                    serviceKey,

                serviceName:
                    service.name,

                deducted:
                    service.cost,

                wallet:
                    Number(
                        updatedUser.wallet
                    ),

                redirect:
                    service.page

            });

        }
        catch (error) {

            console.error(
                "SERVICE PAYMENT ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Service payment करताना error आला."

            });

        }

    }
);


// ============================================================
// FARMER ID PDF DOWNLOAD PAYMENT
// ============================================================

app.post(
    "/api/farmer-id/download",
    requireLogin,
    (req, res) => {

        try {

            const user =
                db.prepare(`
                    SELECT
                        id,
                        mobile,
                        wallet
                    FROM users
                    WHERE id = ?
                `).get(
                    req.session.userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Customer सापडला नाही.",

                    downloadAllowed:
                        false

                });

            }


            const cost =
                Number(
                    SERVICES["farmer-id"]?.cost || 20
                );


            if (
                Number(user.wallet) <
                cost
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        `Wallet मध्ये पुरेसे points नाहीत. ${cost} points आवश्यक आहेत.`,

                    wallet:
                        Number(
                            user.wallet
                        ),

                    required:
                        cost,

                    downloadAllowed:
                        false

                });

            }


            const paymentTransaction =
                db.transaction(
                    () => {

                        const currentUser =
                            db.prepare(`
                                SELECT wallet
                                FROM users
                                WHERE id = ?
                            `).get(
                                user.id
                            );


                        if (!currentUser) {

                            throw new Error(
                                "CUSTOMER_NOT_FOUND"
                            );

                        }


                        if (
                            Number(
                                currentUser.wallet
                            ) < cost
                        ) {

                            throw new Error(
                                "INSUFFICIENT_WALLET"
                            );

                        }


                        const updateResult =
                            db.prepare(`
                                UPDATE users

                                SET wallet =
                                    wallet - ?

                                WHERE id = ?

                                AND wallet >= ?
                            `).run(
                                cost,
                                user.id,
                                cost
                            );


                        if (
                            updateResult.changes !== 1
                        ) {

                            throw new Error(
                                "WALLET_UPDATE_FAILED"
                            );

                        }


                        db.prepare(`
                            INSERT INTO wallet_transactions
                            (
                                user_id,
                                type,
                                amount,
                                description
                            )

                            VALUES
                            (
                                ?,
                                'debit',
                                ?,
                                ?
                            )
                        `).run(

                            user.id,

                            cost,

                            "Farmer ID PDF Download"

                        );

                    }
                );


            paymentTransaction();


            const updatedUser =
                db.prepare(`
                    SELECT wallet
                    FROM users
                    WHERE id = ?
                `).get(
                    user.id
                );


            if (!updatedUser) {

                return res.status(500).json({

                    success: false,

                    message:
                        "Wallet update नंतर Customer data मिळाला नाही.",

                    downloadAllowed:
                        false

                });

            }


            return res.status(200).json({

                success: true,

                message:
                    `Farmer ID PDF Download साठी ${cost} points deduct झाले.`,

                service:
                    "farmer-id",

                serviceName:
                    "Farmer ID Service",

                deducted:
                    cost,

                wallet:
                    Number(
                        updatedUser.wallet
                    ),

                downloadAllowed:
                    true

            });

        }
        catch (error) {

            console.error(
                "FARMER ID DOWNLOAD PAYMENT ERROR:",
                error
            );


            if (
                error &&
                error.message ===
                "INSUFFICIENT_WALLET"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Wallet मध्ये पुरेसे points नाहीत.",

                    downloadAllowed:
                        false

                });

            }


            if (
                error &&
                error.message ===
                "CUSTOMER_NOT_FOUND"
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Customer सापडला नाही.",

                    downloadAllowed:
                        false

                });

            }


            if (
                error &&
                error.message ===
                "WALLET_UPDATE_FAILED"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Wallet update करता आले नाही. कृपया पुन्हा प्रयत्न करा.",

                    downloadAllowed:
                        false

                });

            }


            return res.status(500).json({

                success: false,

                message:
                    "PDF Download payment करताना server error आला.",

                downloadAllowed:
                    false

            });

        }

    }
);


// ============================================================
// SERVICES API
// ============================================================

app.get(
    "/api/services",
    (req, res) => {

        const services =
            Object.entries(
                SERVICES
            ).map(
                ([key, value]) => ({

                    key,

                    name:
                        value.name,

                    cost:
                        value.cost,

                    page:
                        value.page

                })
            );


        res.json({

            success: true,

            services

        });

    }
);


// ============================================================
// PROTECTED SERVICE PAGES
// ============================================================

const serviceFolders = [

    "farmer-id",

    "aadhaar",

    "pan",

    "voter",

    "ncmc",

    "abha",

    "maha-id"

];


serviceFolders.forEach(
    (folder) => {

        app.get(
            `/services/${folder}/`,
            requireServiceLogin,
            (req, res) => {

                sendHtmlFile(

                    res,

                    path.join(
                        PUBLIC_DIR,
                        "services",
                        folder,
                        "index.html"
                    )

                );

            }
        );

    }
);


// ============================================================
// ADMIN LOGIN
// ============================================================

app.post(
    "/api/admin/login",
    async (req, res) => {

        try {

            const username =
                String(
                    req.body.username || ""
                ).trim();

            const password =
                String(
                    req.body.password || ""
                );


            if (
                !username ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Username आणि Password भरा."

                });

            }


            const admin =
                db.prepare(`
                    SELECT *
                    FROM admins
                    WHERE username = ?
                `).get(
                    username
                );


            if (!admin) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Admin Username किंवा Password चुकीचा आहे."

                });

            }


            const validPassword =
                await bcrypt.compare(
                    password,
                    admin.password
                );


            if (!validPassword) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Admin Username किंवा Password चुकीचा आहे."

                });

            }


            req.session.regenerate(
                (sessionError) => {

                    if (sessionError) {

                        return res.status(500).json({

                            success: false,

                            message:
                                "Admin session तयार करताना error आला."

                        });

                    }


                    req.session.adminId =
                        Number(
                            admin.id
                        );


                    req.session.save(
                        (saveError) => {

                            if (saveError) {

                                return res.status(500).json({

                                    success: false,

                                    message:
                                        "Admin session save करताना error आला."

                                });

                            }


                            return res.json({

                                success: true,

                                message:
                                    "Admin Login successful.",

                                redirect:
                                    "/admin/"

                            });

                        }
                    );

                }
            );

        }
        catch (error) {

            console.error(
                "ADMIN LOGIN ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Admin Login करताना error आला."

            });

        }

    }
);


// ============================================================
// ADMIN LOGOUT
// ============================================================

app.post(
    "/api/admin/logout",
    requireAdmin,
    (req, res) => {

        req.session.adminId =
            null;


        res.json({

            success: true,

            message:
                "Admin Logout झाले.",

            redirect:
                "/admin/"

        });

    }
);


// ============================================================
// ADMIN ME
// ============================================================

app.get(
    "/api/admin/me",
    requireAdmin,
    (req, res) => {

        const admin =
            db.prepare(`
                SELECT
                    id,
                    username
                FROM admins
                WHERE id = ?
            `).get(
                req.session.adminId
            );


        if (!admin) {

            return res.status(404).json({

                success: false,

                message:
                    "Admin सापडला नाही."

            });

        }


        res.json({

            success: true,

            admin

        });

    }
);


// ============================================================
// ADMIN USERS
// ============================================================

app.get(
    "/api/admin/users",
    requireAdmin,
    (req, res) => {

        try {

            const users =
                db.prepare(`
                    SELECT
                        id,
                        mobile,
                        wallet,
                        created_at
                    FROM users
                    ORDER BY id DESC
                `).all();


            res.json({

                success: true,

                users

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Customer list मिळाली नाही."

            });

        }

    }
);


// ============================================================
// ADMIN SINGLE USER
// ============================================================

app.get(
    "/api/admin/users/:id",
    requireAdmin,
    (req, res) => {

        try {

            const userId =
                Number(
                    req.params.id
                );


            if (
                !Number.isInteger(
                    userId
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid Customer ID."

                });

            }


            const user =
                db.prepare(`
                    SELECT
                        id,
                        mobile,
                        wallet,
                        created_at
                    FROM users
                    WHERE id = ?
                `).get(
                    userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Customer सापडला नाही."

                });

            }


            res.json({

                success: true,

                user

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Customer details मिळाले नाहीत."

            });

        }

    }
);


// ============================================================
// ADMIN WALLET REQUESTS
// ============================================================

app.get(
    "/api/admin/wallet-requests",
    requireAdmin,
    (req, res) => {

        try {

            const requests =
                db.prepare(`
                    SELECT
                        wallet_requests.id,
                        wallet_requests.user_id,
                        users.mobile,
                        wallet_requests.amount,
                        wallet_requests.utr,
                        wallet_requests.status,
                        wallet_requests.created_at,
                        wallet_requests.verified_at

                    FROM wallet_requests

                    JOIN users
                    ON users.id =
                       wallet_requests.user_id

                    ORDER BY
                        wallet_requests.id DESC

                `).all();


            res.json({

                success: true,

                requests

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Wallet requests मिळाल्या नाहीत."

            });

        }

    }
);


// ============================================================
// PENDING COUNT
// ============================================================

app.get(
    "/api/admin/wallet-requests/pending-count",
    requireAdmin,
    (req, res) => {

        try {

            const result =
                db.prepare(`
                    SELECT
                        COUNT(*) AS count

                    FROM wallet_requests

                    WHERE status =
                        'pending'

                `).get();


            res.json({

                success: true,

                count:
                    Number(
                        result.count || 0
                    )

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Pending count मिळाला नाही."

            });

        }

    }
);


// ============================================================
// APPROVE WALLET
// ============================================================

app.post(
    "/api/admin/wallet-requests/:id/approve",
    requireAdmin,
    (req, res) => {

        try {

            const requestId =
                Number(
                    req.params.id
                );


            if (
                !Number.isInteger(
                    requestId
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid Request ID."

                });

            }


            const request =
                db.prepare(`
                    SELECT *
                    FROM wallet_requests
                    WHERE id = ?
                `).get(
                    requestId
                );


            if (!request) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Wallet Request सापडली नाही."

                });

            }


            if (
                request.status !==
                "pending"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "ही Request आधीच process झाली आहे."

                });

            }


            const transaction =
                db.transaction(
                    () => {

                        db.prepare(`
                            UPDATE users

                            SET wallet =
                                wallet + ?

                            WHERE id = ?

                        `).run(

                            request.amount,

                            request.user_id

                        );


                        db.prepare(`
                            UPDATE wallet_requests

                            SET
                                status =
                                    'approved',

                                verified_at =
                                    CURRENT_TIMESTAMP

                            WHERE id = ?

                        `).run(
                            requestId
                        );


                        db.prepare(`
                            INSERT INTO wallet_transactions
                            (
                                user_id,
                                type,
                                amount,
                                description
                            )

                            VALUES
                            (
                                ?,
                                'credit',
                                ?,
                                ?
                            )

                        `).run(

                            request.user_id,

                            request.amount,

                            "Wallet Add Money"

                        );

                    }
                );


            transaction();


            const updatedUser =
                db.prepare(`
                    SELECT wallet
                    FROM users
                    WHERE id = ?
                `).get(
                    request.user_id
                );


            res.json({

                success: true,

                message:
                    "Wallet मध्ये amount successfully add झाला.",

                amount:
                    request.amount,

                wallet:
                    Number(
                        updatedUser.wallet
                    )

            });

        }
        catch (error) {

            console.error(
                "APPROVE WALLET ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Wallet approve करताना error आला."

            });

        }

    }
);


// ============================================================
// REJECT WALLET
// ============================================================

app.post(
    "/api/admin/wallet-requests/:id/reject",
    requireAdmin,
    (req, res) => {

        try {

            const requestId =
                Number(
                    req.params.id
                );


            const request =
                db.prepare(`
                    SELECT *
                    FROM wallet_requests
                    WHERE id = ?
                `).get(
                    requestId
                );


            if (!request) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Wallet Request सापडली नाही."

                });

            }


            if (
                request.status !==
                "pending"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "ही Request आधीच process झाली आहे."

                });

            }


            db.prepare(`
                UPDATE wallet_requests

                SET
                    status =
                        'rejected',

                    verified_at =
                        CURRENT_TIMESTAMP

                WHERE id = ?

            `).run(
                requestId
            );


            res.json({

                success: true,

                message:
                    "Wallet Request reject केली."

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Wallet Request reject करताना error आला."

            });

        }

    }
);


// ============================================================
// ADMIN ADD POINTS
// ============================================================

app.post(
    "/api/admin/add-points",
    requireAdmin,
    (req, res) => {

        try {

            const userId =
                Number(
                    req.body.userId
                );

            const points =
                Number(
                    req.body.points
                );


            if (
                !Number.isInteger(userId) ||
                !Number.isInteger(points) ||
                points <= 0
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "योग्य User ID आणि Points द्या."

                });

            }


            const user =
                db.prepare(`
                    SELECT
                        id,
                        mobile
                    FROM users
                    WHERE id = ?
                `).get(
                    userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Customer सापडला नाही."

                });

            }


            const transaction =
                db.transaction(
                    () => {

                        db.prepare(`
                            UPDATE users

                            SET wallet =
                                wallet + ?

                            WHERE id = ?

                        `).run(
                            points,
                            userId
                        );


                        db.prepare(`
                            INSERT INTO wallet_transactions
                            (
                                user_id,
                                type,
                                amount,
                                description
                            )

                            VALUES
                            (
                                ?,
                                'credit',
                                ?,
                                ?
                            )

                        `).run(

                            userId,

                            points,

                            "Admin Manual Points"

                        );

                    }
                );


            transaction();


            const updatedUser =
                db.prepare(`
                    SELECT wallet
                    FROM users
                    WHERE id = ?
                `).get(
                    userId
                );


            res.json({

                success: true,

                message:
                    "Points add झाले.",

                mobile:
                    user.mobile,

                wallet:
                    Number(
                        updatedUser.wallet
                    )

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Points add करताना error आला."

            });

        }

    }
);


// ============================================================
// ADMIN DASHBOARD
// ============================================================

app.get(
    "/api/admin/dashboard",
    requireAdmin,
    (req, res) => {

        try {

            const customers =
                db.prepare(`
                    SELECT
                        COUNT(*) AS total
                    FROM users
                `).get().total;


            const pendingRequests =
                db.prepare(`
                    SELECT
                        COUNT(*) AS total

                    FROM wallet_requests

                    WHERE status =
                        'pending'

                `).get().total;


            const approvedRequests =
                db.prepare(`
                    SELECT
                        COUNT(*) AS total

                    FROM wallet_requests

                    WHERE status =
                        'approved'

                `).get().total;


            const totalWallet =
                db.prepare(`
                    SELECT

                        COALESCE(
                            SUM(wallet),
                            0
                        ) AS total

                    FROM users

                `).get().total;


            res.json({

                success: true,

                stats: {

                    customers:
                        Number(
                            customers || 0
                        ),

                    pendingRequests:
                        Number(
                            pendingRequests || 0
                        ),

                    approvedRequests:
                        Number(
                            approvedRequests || 0
                        ),

                    totalWallet:
                        Number(
                            totalWallet || 0
                        )

                }

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Admin dashboard data मिळाला नाही."

            });

        }

    }
);


// ============================================================
// FILE WATCHER
// ============================================================

// IMPORTANT:
// Render/Production वर fs.watch चालवायची गरज नाही.
// त्यामुळे development मध्येच watcher सुरू होईल.

let reloadTimer =
    null;


function notifyLiveReload() {

    liveVersion =
        Date.now();


    console.log(
        "LIVE RELOAD: CHANGE DETECTED"
    );


    for (
        const client of liveReloadClients
    ) {

        try {

            client.write(
                "data: reload\n\n"
            );

        }
        catch (error) {

            liveReloadClients.delete(
                client
            );

        }

    }

}


function startFileWatcher() {

    if (IS_PRODUCTION) {

        console.log(
            "LIVE FILE WATCHER: DISABLED IN PRODUCTION"
        );

        return;

    }


    if (
        !fs.existsSync(
            PUBLIC_DIR
        )
    ) {

        console.log(
            "WARNING: public folder सापडला नाही."
        );

        return;

    }


    try {

        fs.watch(
            PUBLIC_DIR,
            {
                recursive: true
            },
            (eventType, filename) => {

                if (!filename) {

                    return;

                }


                const fileName =
                    String(
                        filename
                    );


                if (
                    fileName.includes(
                        "node_modules"
                    )
                ) {

                    return;

                }


                if (
                    fileName.endsWith(
                        ".tmp"
                    )
                ) {

                    return;

                }


                if (
                    fileName.endsWith(
                        ".log"
                    )
                ) {

                    return;

                }


                console.log(
                    `FILE CHANGED: ${fileName}`
                );


                clearTimeout(
                    reloadTimer
                );


                reloadTimer =
                    setTimeout(
                        () => {

                            notifyLiveReload();

                        },
                        250
                    );

            }
        );


        console.log(
            "LIVE FILE WATCHER ACTIVE."
        );

        console.log(
            "HTML / CSS / JS changes will auto-refresh."
        );

    }
    catch (error) {

        console.error(
            "LIVE FILE WATCHER ERROR:",
            error
        );

    }

}


startFileWatcher();


// ============================================================
// STATIC FILES
// ============================================================

app.use(
    express.static(
        PUBLIC_DIR,
        {

            etag: false,

            lastModified: false,

            maxAge: 0,

            setHeaders:
                (res) => {

                    res.setHeader(
                        "Cache-Control",
                        "no-store, no-cache, must-revalidate, proxy-revalidate"
                    );

                    res.setHeader(
                        "Pragma",
                        "no-cache"
                    );

                    res.setHeader(
                        "Expires",
                        "0"
                    );

                }

        }
    )
);


// ============================================================
// 404
// ============================================================

app.use(
    (req, res) => {

        res.status(404).send(`

<!DOCTYPE html>

<html lang="mr">

<head>

<meta charset="UTF-8">

<meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
>

<title>Page Not Found</title>

<style>

body {

    margin: 0;

    font-family:
        Arial,
        "Noto Sans Devanagari",
        sans-serif;

    background:
        #f5f8fc;

    color:
        #082f68;

    text-align:
        center;

    padding-top:
        100px;

}

h1 {

    font-size:
        70px;

    margin:
        0 0 10px;

}

h2 {

    margin-bottom:
        10px;

}

a {

    display:
        inline-block;

    margin-top:
        20px;

    padding:
        12px 25px;

    background:
        #082f68;

    color:
        white;

    text-decoration:
        none;

    border-radius:
        7px;

}

</style>

</head>

<body>

<h1>404</h1>

<h2>Page सापडले नाही</h2>

<p>
आपण शोधत असलेले पेज उपलब्ध नाही.
</p>

<a href="/home/">
← Home Page
</a>

</body>

</html>

        `);

    }
);


// ============================================================
// SERVER START
// ============================================================

const server =
    app.listen(
        PORT,
        HOST,
        () => {

            console.log("");

            console.log(
                "================================================"
            );

            console.log(
                "        APANI ONLINE SARKAR"
            );

            console.log(
                "================================================"
            );

            console.log(
                `Server Started on Port: ${PORT}`
            );

            console.log(
                `Environment: ${
                    IS_PRODUCTION
                        ? "PRODUCTION"
                        : "DEVELOPMENT"
                }`
            );

            console.log(
                "================================================"
            );

            console.log(
                "Customer Login: /login/"
            );

            console.log(
                "Customer Register: /register/"
            );

            console.log(
                "Customer Home : /home/"
            );

            console.log(
                "Admin Panel   : /admin/"
            );

            console.log(
                "================================================"
            );

            if (!IS_PRODUCTION) {

                console.log(
                    "Admin Username: admin"
                );

                console.log(
                    "Admin Password: admin123"
                );

            }

            console.log(
                "================================================"
            );

            if (IS_PRODUCTION) {

                console.log(
                    "LIVE RELOAD: DISABLED IN PRODUCTION"
                );

            }
            else {

                console.log(
                    "LIVE RELOAD: ACTIVE"
                );

                console.log(
                    "HTML / CSS / JS changes will auto-refresh."
                );

            }

            console.log(
                "================================================"
            );

            console.log("");

        }
    );


// ============================================================
// SERVER ERROR
// ============================================================

server.on(
    "error",
    (error) => {

        console.error(
            "SERVER ERROR:",
            error
        );


        if (
            error.code ===
            "EADDRINUSE"
        ) {

            console.error(
                `Port ${PORT} already वापरात आहे.`
            );

            console.error(
                "आधी चालू असलेला Node server बंद करा."
            );

            process.exit(1);

        }

    }
);


// ============================================================
// PROCESS ERRORS
// ============================================================

process.on(
    "uncaughtException",
    (error) => {

        console.error(
            "UNCAUGHT EXCEPTION:",
            error
        );

    }
);


process.on(
    "unhandledRejection",
    (error) => {

        console.error(
            "UNHANDLED REJECTION:",
            error
        );

    }
);


// ============================================================
// GRACEFUL SHUTDOWN
// ============================================================

function shutdown(
    signal
) {

    console.log(
        `${signal} received. Server shutting down...`
    );


    server.close(
        () => {

            try {

                db.close();

            }
            catch (error) {

                console.error(
                    "Database close error:",
                    error
                );

            }


            process.exit(0);

        }
    );

}


process.on(
    "SIGINT",
    () =>
        shutdown("SIGINT")
);


process.on(
    "SIGTERM",
    () =>
        shutdown("SIGTERM")
);