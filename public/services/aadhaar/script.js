/* =========================================================
   APANI ONLINE SARKAR
   AADHAAR SERVICES JAVASCRIPT
========================================================= */


/* ================= MOBILE MENU ================= */

function toggleMenu() {

    const navbar = document.querySelector(".navbar");


    if (!navbar) {
        return;
    }


    if (navbar.style.display === "flex") {

        navbar.style.display = "none";

        return;

    }


    navbar.style.display = "flex";

    navbar.style.flexDirection = "column";

    navbar.style.position = "absolute";

    navbar.style.top = "82px";

    navbar.style.right = "20px";

    navbar.style.background = "white";

    navbar.style.padding = "20px";

    navbar.style.borderRadius = "10px";

    navbar.style.boxShadow =
        "0 10px 30px rgba(0,0,0,0.15)";

}


/* ================= APPLY SERVICE ================= */

function applyService(serviceName) {

    /*
        पुढच्या Step मध्ये इथे आपला
        Customer Application Form जोडू.

        सध्या फक्त service चे नाव दाखवत आहोत.
    */


    alert(
        serviceName +
        "\n\nया सेवेसाठी अर्ज प्रक्रिया पुढील Step मध्ये जोडली जाईल."
    );

}