/* =========================================================
   APANI ONLINE SARKAR
   AADHAAR SERVICES JAVASCRIPT
========================================================= */


/* =========================================================
   MOBILE MENU
========================================================= */

function toggleMenu() {

    const navbar =
        document.querySelector(".navbar");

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



/* =========================================================
   MESSAGE
========================================================= */

function showServiceMessage(
    message,
    type = "success"
) {

    const box =
        document.getElementById(
            "serviceMessage"
        );

    if (!box) {
        alert(message);
        return;
    }

    box.textContent = message;

    box.className = type;

    box.style.display = "block";


    setTimeout(
        () => {

            box.style.display = "none";

        },
        4000
    );
}



/* =========================================================
   APPLY SERVICE
   REQUIRED POINTS = 5
========================================================= */

async function applyService(
    serviceKey,
    serviceUrl,
    button
) {


    /* =====================================================
       PREVENT DOUBLE CLICK
    ===================================================== */

    if (
        button &&
        button.dataset.processing === "true"
    ) {

        return;
    }


    if (button) {

        button.dataset.processing =
            "true";

        button.classList.add(
            "loading"
        );

        button.dataset.originalText =
            button.innerHTML;

        button.innerHTML =
            "⏳ तपासत आहे...";
    }



    /* =====================================================
       OPEN BLANK WINDOW
       Browser popup blocker avoid
    ===================================================== */

    let newWindow = null;


    if (serviceUrl) {

        try {

            newWindow =
                window.open(
                    "",
                    "_blank"
                );

        }
        catch (error) {

            newWindow = null;

        }
    }



    try {


        /* =================================================
           CALL SERVER

           प्रत्येक Aadhaar service = 5 Points
        ================================================= */

        const response =
            await fetch(
                "/api/service/use",
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    credentials:
                        "same-origin",

                    body:
                        JSON.stringify({

                            service:
                                serviceKey,

                            points:
                                5

                        })
                }
            );



        /* =================================================
           READ RESPONSE
        ================================================= */

        let data;


        try {

            data =
                await response.json();

        }
        catch (jsonError) {

            data = {

                success: false,

                message:
                    "Server कडून योग्य response मिळाला नाही."

            };
        }



        /* =================================================
           PAYMENT / SERVICE FAILED
        ================================================= */

        if (
            !response.ok ||
            !data.success
        ) {


            /* ---------------------------------------------
               CLOSE BLANK WINDOW
            --------------------------------------------- */

            if (
                newWindow &&
                !newWindow.closed
            ) {

                newWindow.close();

            }



            /* ---------------------------------------------
               LOGIN REQUIRED
            --------------------------------------------- */

            if (
                data.loginRequired
            ) {

                showServiceMessage(

                    "❌ कृपया आधी Login करा.",

                    "error"

                );


                setTimeout(
                    () => {

                        window.location.href =
                            "/login/";

                    },
                    1200
                );


                return;
            }



            /* ---------------------------------------------
               INSUFFICIENT WALLET
            --------------------------------------------- */

            if (
                data.error ===
                "INSUFFICIENT_WALLET"
            ) {

                showServiceMessage(

                    "❌ Wallet मध्ये पुरेसे Points नाहीत. " +
                    "आवश्यक: 5 Points | " +
                    "उपलब्ध: " +
                    (data.wallet ?? 0) +
                    " Points",

                    "error"
                );


                setTimeout(
                    () => {

                        const go =
                            confirm(

                                "Wallet मध्ये Points कमी आहेत.\n\n" +
                                "Add Money करण्यासाठी Dashboard उघडायचा आहे का?"

                            );


                        if (go) {

                            window.location.href =
                                "/dashboard/";

                        }

                    },
                    500
                );


                return;
            }



            /* ---------------------------------------------
               OTHER SERVER ERROR
            --------------------------------------------- */

            showServiceMessage(

                data.message ||
                "Service वापरता आली नाही.",

                "error"

            );


            return;
        }



        /* =================================================
           SUCCESS
        ================================================= */

        showServiceMessage(

            "✅ " +
            (data.serviceName || "Aadhaar Service") +
            " साठी 5 Points कट झाले. " +
            "उर्वरित Wallet: " +
            (data.wallet ?? 0) +
            " Points",

            "success"

        );



        /* =================================================
           BUTTON SUCCESS
        ================================================= */

        if (button) {

            button.innerHTML =
                "✅ Payment झाले";

        }



        /* =================================================
           OPEN SERVICE WEBSITE
        ================================================= */

        if (serviceUrl) {


            if (
                newWindow &&
                !newWindow.closed
            ) {

                newWindow.location.href =
                    serviceUrl;

            }
            else {

                window.open(
                    serviceUrl,
                    "_blank"
                );

            }

        }
        else {


            /* ---------------------------------------------
               NO URL
            --------------------------------------------- */

            setTimeout(
                () => {

                    alert(

                        "✅ Service Payment यशस्वी झाली.\n\n" +
                        "5 Points Wallet मधून कट झाले.\n\n" +
                        "ही सेवा पुढील प्रक्रियेसाठी उपलब्ध केली जाईल."

                    );

                },
                300
            );

        }


    }
    catch (error) {


        console.error(
            "SERVICE PAYMENT ERROR:",
            error
        );


        /* =================================================
           CLOSE BLANK WINDOW
        ================================================= */

        if (
            newWindow &&
            !newWindow.closed
        ) {

            newWindow.close();

        }


        showServiceMessage(

            "❌ Server शी संपर्क होऊ शकला नाही. " +
            "कृपया पुन्हा प्रयत्न करा.",

            "error"

        );

    }



    finally {


        /* =================================================
           RESET BUTTON
        ================================================= */

        if (button) {

            button.dataset.processing =
                "false";

            button.classList.remove(
                "loading"
            );


            setTimeout(
                () => {

                    if (
                        button.dataset.processing !==
                        "true"
                    ) {

                        button.innerHTML =
                            button.dataset.originalText ||
                            "अर्ज करा →";

                    }

                },
                3000
            );

        }

    }

}