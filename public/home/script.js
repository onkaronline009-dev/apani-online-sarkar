// ============================================================
// APANI ONLINE SARKAR
// HOME PAGE JAVASCRIPT
// ============================================================


// ============================================================
// MOBILE MENU
// ============================================================

function toggleMenu() {

    const navbar = document.querySelector(".navbar");

    if (!navbar) {
        return;
    }

    if (navbar.style.display === "flex") {

        navbar.style.display = "none";

    } else {

        navbar.style.display = "flex";

        navbar.style.flexDirection = "column";

        navbar.style.position = "absolute";

        navbar.style.top = "80px";

        navbar.style.right = "15px";

        navbar.style.background = "#ffffff";

        navbar.style.padding = "20px";

        navbar.style.borderRadius = "10px";

        navbar.style.boxShadow =
            "0 10px 30px rgba(0,0,0,0.15)";

        navbar.style.zIndex = "9999";

    }

}



// ============================================================
// SERVICE
// ============================================================

function openService(serviceName) {

    alert(
        serviceName +
        " सेवा लवकरच उपलब्ध केली जाईल."
    );

}



// ============================================================
// ALL SERVICES
// ============================================================

function showAllServices() {

    document
        .getElementById("services")
        .scrollIntoView({
            behavior: "smooth"
        });

}



// ============================================================
// APPLICATION STATUS
// ============================================================

function checkStatus() {

    const input =
        document.getElementById(
            "applicationNumber"
        );

    if (!input) {
        return;
    }

    const number =
        input.value.trim();

    if (!number) {

        alert(
            "कृपया Application Number टाका."
        );

        input.focus();

        return;
    }


    alert(
        "Application Number: " +
        number +
        "\n\nStatus system पुढील टप्प्यात जोडण्यात येईल."
    );

}