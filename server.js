// ============================================================
// APANI ONLINE SARKAR
// COMPLETE MAIN SERVER.JS
// CUSTOMER + ADMIN + WALLET + SERVICES
// ============================================================

const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();

const PORT = 3000;


// ============================================================
// DATABASE
// ============================================================

const db = new Database(
    path.join(__dirname, "apani-online.db")
);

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
// WALLET REQUESTS TABLE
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
        FOREIGN KEY(user_id) REFERENCES users(id)
    )
`).run();


// ============================================================
// WALLET TRANSACTIONS TABLE
// ============================================================

db.prepare(`
    CREATE TABLE IF NOT EXISTS wallet_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        amount INTEGER NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )
`).run();


// ============================================================
// ADMIN TABLE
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

const adminExists = db
    .prepare(`
        SELECT id
        FROM admins
        WHERE username = ?
    `)
    .get("admin");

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
}


// ============================================================
// SERVICE LIST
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
// MIDDLEWARE
// ============================================================

app.use(
    express.json()
);

app.use(
    express.urlencoded({
        extended: true
    })
);


// ============================================================
// SESSION
// ============================================================

app.use(
    session({

        secret:
            "APANI_ONLINE_SARKAR_SECRET_2026",

        resave: false,

        saveUninitialized: false,

        cookie: {

            httpOnly: true,

            sameSite: "lax",

            secure: false,

            maxAge:
                24 * 60 * 60 * 1000

        }

    })
);


// ============================================================
// CUSTOMER LOGIN CHECK
// ============================================================

function requireLogin(req, res, next) {

    if (!req.session.userId) {

        return res.status(401).json({

            success: false,

            message:
                "कृपया आधी Login करा.",

            loginRequired: true,

            redirect:
                "/login/"

        });

    }

    next();
}


// ============================================================
// SERVICE PAGE LOGIN CHECK
// ============================================================

function requireServiceLogin(req, res, next) {

    if (!req.session.userId) {

        return res.redirect(
            "/login/"
        );

    }

    next();
}


// ============================================================
// ADMIN LOGIN CHECK
// ============================================================

function requireAdmin(req, res, next) {

    if (!req.session.adminId) {

        return res.status(401).json({

            success: false,

            message:
                "Admin Login आवश्यक आहे.",

            loginRequired: true,

            redirect:
                "/admin/"

        });

    }

    next();
}


// ============================================================
// PUBLIC STATIC FILES
// ============================================================

app.use(
    express.static(
        path.join(
            __dirname,
            "public"
        )
    )
);


// ============================================================
// HOME PAGE
// ============================================================

app.get(
    "/",
    (req, res) => {

        res.sendFile(
            path.join(
                __dirname,
                "public",
                "home",
                "index.html"
            )
        );

    }
);

app.get(
    "/home/",
    (req, res) => {

        res.sendFile(
            path.join(
                __dirname,
                "public",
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
    "/login/",
    (req, res) => {

        res.sendFile(
            path.join(
                __dirname,
                "public",
                "login",
                "index.html"
            )
        );

    }
);


// ============================================================
// ADMIN PAGE
// ============================================================

app.get(
    "/admin/",
    (req, res) => {

        res.sendFile(
            path.join(
                __dirname,
                "public",
                "admin",
                "index.html"
            )
        );

    }
);


// ============================================================
// OLD DASHBOARD URL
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
                req.session.userId || null,

            adminId:
                req.session.adminId || null

        });

    }
);


// ============================================================
// CUSTOMER REGISTER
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

                                wallet: 0,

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
// CUSTOMER LOGIN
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
// CUSTOMER LOGOUT
// ============================================================

app.post(
    "/api/logout",
    (req, res) => {

        req.session.destroy(
            (error) => {

                if (error) {

                    console.error(
                        "LOGOUT ERROR:",
                        error
                    );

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
// CURRENT CUSTOMER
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

            user:
                user

        });

    }
);


// ============================================================
// CUSTOMER WALLET
// ============================================================

app.get(
    "/api/wallet",
    requireLogin,
    (req, res) => {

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
                    "User सापडला नाही."

            });

        }


        res.json({

            success: true,

            wallet:
                user.wallet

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
                    result.lastInsertRowid,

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
// CUSTOMER WALLET REQUEST HISTORY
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

                requests:
                    requests

            });

        }

        catch (error) {

            console.error(
                "WALLET REQUEST HISTORY ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Wallet request history मिळाली नाही."

            });

        }

    }
);


// ============================================================
// CUSTOMER TRANSACTION HISTORY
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

                transactions:
                    transactions

            });

        }

        catch (error) {

            console.error(
                "TRANSACTION HISTORY ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Transaction history मिळाली नाही."

            });

        }

    }
);


// ============================================================
// SERVICE USE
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
                SERVICES[serviceKey];


            if (!service) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Service उपलब्ध नाही."

                });

            }


            const cost =
                service.cost;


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
                Number(user.wallet) < cost
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        `Wallet मध्ये पुरेसे points नाहीत. ${cost} points आवश्यक आहेत.`,

                    wallet:
                        Number(user.wallet),

                    required:
                        cost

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
                        `).run(
                            cost,
                            user.id
                        );


                        db.prepare(`
                            INSERT INTO wallet_transactions
                            (
                                user_id,
                                type,
                                amount,
                                description
                            )
                            VALUES (?, 'debit', ?, ?)
                        `).run(
                            user.id,
                            cost,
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
                    `${service.name} साठी ${cost} points deduct झाले.`,

                service:
                    serviceKey,

                serviceName:
                    service.name,

                deducted:
                    cost,

                wallet:
                    updatedUser.wallet,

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
// SERVICE INFO
// ============================================================

app.get(
    "/api/services",
    (req, res) => {

        const services =
            Object.entries(
                SERVICES
            ).map(
                ([key, value]) => ({

                    key:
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

            services:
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

                res.sendFile(
                    path.join(
                        __dirname,
                        "public",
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

                        console.error(
                            "ADMIN SESSION ERROR:",
                            sessionError
                        );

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

                                console.error(
                                    "ADMIN SESSION SAVE ERROR:",
                                    saveError
                                );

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
// ADMIN CURRENT LOGIN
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

            admin:
                admin

        });

    }
);


// ============================================================
// ADMIN CUSTOMER LIST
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

                users:
                    users

            });

        }

        catch (error) {

            console.error(
                "ADMIN USERS ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Customer list मिळाली नाही."

            });

        }

    }
);


// ============================================================
// ADMIN SINGLE CUSTOMER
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
                !Number.isInteger(userId)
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

                user:
                    user

            });

        }

        catch (error) {

            console.error(
                "ADMIN SINGLE USER ERROR:",
                error
            );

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

                requests:
                    requests

            });

        }

        catch (error) {

            console.error(
                "ADMIN WALLET REQUESTS ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Wallet requests मिळाल्या नाहीत."

            });

        }

    }
);


// ============================================================
// ADMIN PENDING WALLET REQUEST COUNT
// ============================================================

app.get(
    "/api/admin/wallet-requests/pending-count",
    requireAdmin,
    (req, res) => {

        try {

            const result =
                db.prepare(`
                    SELECT COUNT(*) AS count
                    FROM wallet_requests
                    WHERE status = 'pending'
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

            console.error(
                "PENDING COUNT ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Pending count मिळाला नाही."

            });

        }

    }
);


// ============================================================
// ADMIN APPROVE WALLET REQUEST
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
                                status = 'approved',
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
                            VALUES (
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
                    updatedUser.wallet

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
// ADMIN REJECT WALLET REQUEST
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


            db.prepare(`
                UPDATE wallet_requests
                SET
                    status = 'rejected',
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

            console.error(
                "REJECT WALLET ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Wallet Request reject करताना error आला."

            });

        }

    }
);


// ============================================================
// ADMIN ADD POINTS MANUALLY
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
                            VALUES (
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
                    updatedUser.wallet

            });

        }

        catch (error) {

            console.error(
                "ADD POINTS ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Points add करताना error आला."

            });

        }

    }
);


// ============================================================
// ADMIN DASHBOARD DATA
// ============================================================

app.get(
    "/api/admin/dashboard",
    requireAdmin,
    (req, res) => {

        try {

            const customers =
                db.prepare(`
                    SELECT COUNT(*) AS total
                    FROM users
                `).get().total;


            const pendingRequests =
                db.prepare(`
                    SELECT COUNT(*) AS total
                    FROM wallet_requests
                    WHERE status = 'pending'
                `).get().total;


            const approvedRequests =
                db.prepare(`
                    SELECT COUNT(*) AS total
                    FROM wallet_requests
                    WHERE status = 'approved'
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
                        customers,

                    pendingRequests:
                        pendingRequests,

                    approvedRequests:
                        approvedRequests,

                    totalWallet:
                        totalWallet

                }

            });

        }

        catch (error) {

            console.error(
                "ADMIN DASHBOARD ERROR:",
                error
            );

            res.status(500).json({

                success: false,

                message:
                    "Admin dashboard data मिळाला नाही."

            });

        }

    }
);


// ============================================================
// 404 PAGE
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

a:hover {

    background:
        #0b4d9c;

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
// START SERVER
// ============================================================

app.listen(
    PORT,
    () => {

        console.log(
            "================================================"
        );

        console.log(
            "APANI ONLINE SARKAR"
        );

        console.log(
            `Server Started: http://localhost:${PORT}`
        );

        console.log(
            "================================================"
        );

        console.log(
            "Customer Login: /login/"
        );

        console.log(
            "Customer Home: /home/"
        );

        console.log(
            "Admin Panel: /admin/"
        );

        console.log(
            "Admin Username: admin"
        );

        console.log(
            "Admin Password: admin123"
        );

        console.log(
            "================================================"
        );

    }
);