// ============================================================
// APANI ONLINE SARKAR
// COMPLETE DIAGNOSTIC / ERROR CHECKER
// ============================================================

const fs = require("fs");
const path = require("path");
const http = require("http");

console.log("");
console.log("============================================================");
console.log("        APANI ONLINE SARKAR - SYSTEM CHECK");
console.log("============================================================");
console.log("");

const ROOT = __dirname;

// ============================================================
// 1. BASIC PROJECT CHECK
// ============================================================

console.log("1) PROJECT FOLDER");
console.log("------------------------------------------------------------");
console.log("Project Path :", ROOT);
console.log("");


// ============================================================
// 2. REQUIRED FILES / FOLDERS
// ============================================================

const requiredPaths = [

    "server.js",

    "apani-online.db",

    "public",

    "public/home",
    "public/home/index.html",

    "public/login",
    "public/login/index.html",

    "public/register",
    "public/register/register.html",

    "public/admin",
    "public/admin/index.html",

    "public/dashboard",
    "public/dashboard/index.html",

    "public/services",
    "public/services/farmer-id",
    "public/services/farmer-id/index.html",

    "public/services/aadhaar",
    "public/services/aadhaar/index.html",

    "public/services/pan",
    "public/services/pan/index.html",

    "public/services/voter",
    "public/services/voter/index.html",

    "public/services/ncmc",
    "public/services/ncmc/index.html",

    "public/services/abha",
    "public/services/abha/index.html",

    "public/services/maha-id",
    "public/services/maha-id/index.html"
];

console.log("2) FILE / FOLDER CHECK");
console.log("------------------------------------------------------------");

let missingCount = 0;

for (const item of requiredPaths) {

    const fullPath = path.join(ROOT, item);

    if (fs.existsSync(fullPath)) {

        console.log("OK      :", item);

    } else {

        console.log("MISSING :", item);

        missingCount++;
    }
}

console.log("");


// ============================================================
// 3. PACKAGE CHECK
// ============================================================

console.log("3) NODE PACKAGE CHECK");
console.log("------------------------------------------------------------");

const packages = [
    "express",
    "express-session",
    "bcryptjs",
    "better-sqlite3"
];

let packageMissing = 0;

for (const pkg of packages) {

    try {

        require.resolve(pkg);

        console.log("OK      :", pkg);

    } catch (error) {

        console.log("MISSING :", pkg);

        packageMissing++;
    }
}

console.log("");


// ============================================================
// 4. SERVER.JS SYNTAX CHECK
// ============================================================

console.log("4) SERVER.JS SYNTAX CHECK");
console.log("------------------------------------------------------------");

const serverPath = path.join(ROOT, "server.js");

if (fs.existsSync(serverPath)) {

    try {

        const Module = require("module");

        const code = fs.readFileSync(
            serverPath,
            "utf8"
        );

        new Function(code);

        console.log("OK      : server.js syntax appears valid");

    } catch (error) {

        console.log("ERROR   : server.js syntax problem");
        console.log("");
        console.log("Error Message:");
        console.log(error.message);

    }

} else {

    console.log("ERROR   : server.js not found");
}

console.log("");


// ============================================================
// 5. REGISTER PATH CHECK
// ============================================================

console.log("5) REGISTER PAGE CHECK");
console.log("------------------------------------------------------------");

const registerOptions = [

    path.join(
        ROOT,
        "public",
        "register",
        "register.html"
    ),

    path.join(
        ROOT,
        "public",
        "login",
        "register.html"
    )
];

let registerFound = false;

for (const file of registerOptions) {

    if (fs.existsSync(file)) {

        console.log("FOUND   :", file);

        registerFound = true;

    }
}

if (!registerFound) {

    console.log(
        "ERROR   : register.html कुठेही सापडले नाही."
    );
}

console.log("");


// ============================================================
// 6. LOGIN PAGE CHECK
// ============================================================

console.log("6) LOGIN PAGE CHECK");
console.log("------------------------------------------------------------");

const loginPath = path.join(
    ROOT,
    "public",
    "login",
    "index.html"
);

if (fs.existsSync(loginPath)) {

    console.log(
        "OK      : public/login/index.html"
    );

} else {

    console.log(
        "MISSING : public/login/index.html"
    );
}

console.log("");


// ============================================================
// 7. ADMIN PAGE CHECK
// ============================================================

console.log("7) ADMIN PAGE CHECK");
console.log("------------------------------------------------------------");

const adminPath = path.join(
    ROOT,
    "public",
    "admin",
    "index.html"
);

if (fs.existsSync(adminPath)) {

    console.log(
        "OK      : public/admin/index.html"
    );

} else {

    console.log(
        "MISSING : public/admin/index.html"
    );
}

console.log("");


// ============================================================
// 8. HOME PAGE CHECK
// ============================================================

console.log("8) HOME PAGE CHECK");
console.log("------------------------------------------------------------");

const homePath = path.join(
    ROOT,
    "public",
    "home",
    "index.html"
);

if (fs.existsSync(homePath)) {

    console.log(
        "OK      : public/home/index.html"
    );

} else {

    console.log(
        "MISSING : public/home/index.html"
    );
}

console.log("");


// ============================================================
// 9. DATABASE CHECK
// ============================================================

console.log("9) DATABASE CHECK");
console.log("------------------------------------------------------------");

const dbPath = path.join(
    ROOT,
    "apani-online.db"
);

if (fs.existsSync(dbPath)) {

    console.log(
        "OK      : apani-online.db found"
    );

    try {

        const Database =
            require("better-sqlite3");

        const db =
            new Database(dbPath);

        console.log(
            "OK      : Database opened successfully"
        );

        const tables =
            db.prepare(`
                SELECT name
                FROM sqlite_master
                WHERE type = 'table'
                ORDER BY name
            `).all();

        console.log("");
        console.log("DATABASE TABLES:");

        if (tables.length === 0) {

            console.log(
                "WARNING : No tables found"
            );

        } else {

            for (const table of tables) {

                console.log(
                    "TABLE   :",
                    table.name
                );
            }
        }

        db.close();

    } catch (error) {

        console.log(
            "ERROR   : Database problem"
        );

        console.log(
            error.message
        );
    }

} else {

    console.log(
        "INFO    : apani-online.db अजून तयार झालेली नाही."
    );
}

console.log("");


// ============================================================
// 10. PORT 3000 CHECK
// ============================================================

console.log("10) PORT 3000 CHECK");
console.log("------------------------------------------------------------");

const testServer =
    http.createServer();

testServer.once(
    "error",
    (error) => {

        if (error.code === "EADDRINUSE") {

            console.log(
                "BUSY    : Port 3000 already वापरात आहे."
            );

            console.log(
                "INFO    : कदाचित server.js आधीपासून चालू आहे."
            );

        } else {

            console.log(
                "ERROR   : Port 3000 check failed"
            );

            console.log(
                error.message
            );
        }
    }
);

testServer.once(
    "listening",
    () => {

        console.log(
            "OK      : Port 3000 available आहे."
        );

        testServer.close();
    }
);

testServer.listen(3000);


// ============================================================
// 11. SERVER RUNNING CHECK
// ============================================================

setTimeout(() => {

    console.log("");
    console.log("11) LOCAL SERVER CHECK");
    console.log("------------------------------------------------------------");

    const request =
        http.get(
            "http://localhost:3000/",
            (response) => {

                console.log(
                    "SERVER STATUS :",
                    response.statusCode
                );

                console.log(
                    "SERVER RUNNING : YES"
                );

                response.resume();

                response.on(
                    "end",
                    () => {

                        finishCheck();
                    }
                );
            }
        );

    request.on(
        "error",
        (error) => {

            console.log(
                "SERVER RUNNING : NO"
            );

            console.log(
                "SERVER ERROR   :",
                error.message
            );

            finishCheck();
        }
    );

}, 1000);


// ============================================================
// FINAL REPORT
// ============================================================

function finishCheck() {

    console.log("");
    console.log("============================================================");
    console.log("                 FINAL REPORT");
    console.log("============================================================");

    console.log("");

    console.log(
        "Missing Files/Folders :",
        missingCount
    );

    console.log(
        "Missing Packages      :",
        packageMissing
    );

    console.log("");

    if (
        missingCount === 0 &&
        packageMissing === 0
    ) {

        console.log(
            "STATUS : BASIC PROJECT CHECK PASSED"
        );

    } else {

        console.log(
            "STATUS : PROBLEM FOUND"
        );

    }

    console.log("");

    console.log("============================================================");
    console.log(" IMPORTANT: वरचा पूर्ण OUTPUT मला पाठवा.");
    console.log("============================================================");
    console.log("");

}
