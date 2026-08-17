/* ============================================================
   APANI ONLINE SARKAR
   FARMER ID CARD
   COMPLETE SCRIPT
============================================================ */


/* ============================================================
   PAGE LOAD
============================================================ */

document.addEventListener("DOMContentLoaded", function () {


    const inputs =
        document.querySelectorAll(
            "#farmerForm input, #farmerForm select, #farmerForm textarea"
        );


    inputs.forEach(function (input) {

        input.addEventListener(
            "input",
            updateCard
        );


        input.addEventListener(
            "change",
            updateCard
        );

    });



    /* ========================================================
       PHOTO
    ======================================================== */

    const photoInput =
        document.getElementById("photo");


    if (photoInput) {

        photoInput.addEventListener(
            "change",
            function () {


                const file =
                    this.files[0];


                if (!file) {
                    return;
                }


                if (!file.type.startsWith("image/")) {

                    alert(
                        "कृपया image photo निवडा."
                    );

                    this.value = "";

                    return;

                }


                const reader =
                    new FileReader();


                reader.onload =
                    function (event) {


                        const image =
                            event.target.result;


                        const photoPreview =
                            document.getElementById(
                                "photoPreview"
                            );


                        const photoPlaceholder =
                            document.getElementById(
                                "photoPlaceholder"
                            );


                        const cardPhoto =
                            document.getElementById(
                                "cardPhoto"
                            );


                        if (photoPreview) {

                            photoPreview.src =
                                image;

                            photoPreview.style.display =
                                "block";

                        }


                        if (photoPlaceholder) {

                            photoPlaceholder.style.display =
                                "none";

                        }


                        if (cardPhoto) {

                            cardPhoto.src =
                                image;

                            cardPhoto.style.display =
                                "block";

                        }

                    };


                reader.readAsDataURL(file);

            }
        );

    }



    updateCard();

});



/* ============================================================
   GET VALUE
============================================================ */

function getValue(id) {

    const element =
        document.getElementById(id);


    if (!element) {
        return "";
    }


    return element.value.trim();
}



/* ============================================================
   SET TEXT
============================================================ */

function setText(id, value) {

    const element =
        document.getElementById(id);


    if (!element) {
        return;
    }


    element.textContent =
        value || "—";
}



/* ============================================================
   DATE FORMAT
============================================================ */

function formatDate(dateValue) {

    if (!dateValue) {
        return "—";
    }


    const parts =
        dateValue.split("-");


    if (parts.length !== 3) {
        return dateValue;
    }


    return (
        parts[2] +
        "/" +
        parts[1] +
        "/" +
        parts[0]
    );
}



/* ============================================================
   TODAY
============================================================ */

function getTodayDate() {

    const today =
        new Date();


    const day =
        String(
            today.getDate()
        ).padStart(2, "0");


    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");


    const year =
        today.getFullYear();


    return (
        day +
        "/" +
        month +
        "/" +
        year
    );
}



/* ============================================================
   ADD LAND
============================================================ */

function addLand() {

    const landRows =
        document.getElementById(
            "landRows"
        );


    if (!landRows) {
        return;
    }


    const row =
        document.createElement(
            "div"
        );


    row.className =
        "land-row";


    row.innerHTML = `

        <div class="input-box">

            <label>
                Khata
            </label>

            <input
                type="text"
                class="khata-input"
                placeholder="उदा. 243">

        </div>


        <div class="input-box">

            <label>
                Khasra
            </label>

            <input
                type="text"
                class="khasra-input"
                placeholder="उदा. 78">

        </div>


        <div class="input-box">

            <label>
                Area
            </label>

            <input
                type="text"
                class="land-area-input"
                placeholder="उदा. 0.2 Ha">

        </div>


        <button
            type="button"
            class="remove-land"
            onclick="removeLand(this)">

            ✕

        </button>

    `;


    landRows.appendChild(row);



    /* नवीन row च्या input ला LIVE UPDATE */

    row.querySelectorAll(
        "input"
    ).forEach(function (input) {


        input.addEventListener(
            "input",
            updateCard
        );


        input.addEventListener(
            "change",
            updateCard
        );

    });


    updateCard();
}



/* ============================================================
   REMOVE LAND
============================================================ */

function removeLand(button) {

    const row =
        button.closest(
            ".land-row"
        );


    if (!row) {
        return;
    }


    row.remove();


    updateCard();
}



/* ============================================================
   GET ALL LAND DATA
============================================================ */

function getLandData() {

    const rows =
        document.querySelectorAll(
            "#landRows .land-row"
        );


    const data = [];


    rows.forEach(function (row) {


        const khataInput =
            row.querySelector(
                ".khata-input"
            );


        const khasraInput =
            row.querySelector(
                ".khasra-input"
            );


        const areaInput =
            row.querySelector(
                ".land-area-input"
            );


        const khata =
            khataInput
                ? khataInput.value.trim()
                : "";


        const khasra =
            khasraInput
                ? khasraInput.value.trim()
                : "";


        const area =
            areaInput
                ? areaInput.value.trim()
                : "";



        /*
           पूर्ण रिकामी row Back table मध्ये
           दाखवायची नाही.
        */

        if (
            khata ||
            khasra ||
            area
        ) {

            data.push({

                khata:
                    khata,

                khasra:
                    khasra,

                area:
                    area

            });

        }

    });


    return data;
}



/* ============================================================
   UPDATE BACK LAND TABLE
============================================================ */

function updateBackLandTable() {

    const tbody =
        document.getElementById(
            "backLandTableBody"
        );


    if (!tbody) {
        return;
    }


    /*
       आधीच्या सर्व rows delete
    */

    tbody.innerHTML = "";



    const landData =
        getLandData();



    /*
       फक्त actual भरलेली जमीन
       table मध्ये तयार होईल.
    */

    landData.forEach(function (land) {


        const tr =
            document.createElement(
                "tr"
            );


        const tdKhata =
            document.createElement(
                "td"
            );


        const tdKhasra =
            document.createElement(
                "td"
            );


        const tdArea =
            document.createElement(
                "td"
            );



        tdKhata.textContent =
            land.khata;


        tdKhasra.textContent =
            land.khasra;


        tdArea.textContent =
            land.area;



        tr.appendChild(
            tdKhata
        );


        tr.appendChild(
            tdKhasra
        );


        tr.appendChild(
            tdArea
        );


        tbody.appendChild(
            tr
        );

    });

}



/* ============================================================
   UPDATE CARD
============================================================ */

function updateCard() {


    /* ========================================================
       PERSONAL
    ======================================================== */

    const farmerId =
        getValue("farmerId");


    const name =
        getValue("name");


    const nameEnglish =
        getValue("nameEnglish");


    const gender =
        getValue("gender");


    const dob =
        getValue("dob");


    const caste =
        getValue("caste");


    const area =
        getValue("area");


    const aadhaar =
        getValue("aadhaar");


    const approvalDate =
        getValue("approvalDate");



    /* ========================================================
       ADDRESS
    ======================================================== */

    const address =
        getValue("address");



    /* ========================================================
       LOCATION
    ======================================================== */

    const district =
        getValue("district");


    const taluka =
        getValue("taluka");


    const village =
        getValue("village");



    /* ========================================================
       FRONT
    ======================================================== */

    setText(
        "cardName",
        name
    );


    setText(
        "cardNameEnglish",
        nameEnglish
    );


    setText(
        "cardGender",
        gender
    );


    setText(
        "cardDob",
        formatDate(dob)
    );


    setText(
        "cardCaste",
        caste
    );


    setText(
        "cardArea",
        area
    );


    setText(
        "cardAadhaar",
        aadhaar
    );


    setText(
        "cardFarmerId",
        farmerId
    );


    setText(
        "cardApprovalDate",
        formatDate(approvalDate)
    );



    /* ========================================================
       BACK ADDRESS
    ======================================================== */

    setText(
        "cardAddressValue",
        address
    );



    /* ========================================================
       BACK LOCATION
    ======================================================== */

    let locationText = "";


    if (district) {

        locationText +=
            "District: " +
            district;

    }


    if (taluka) {

        if (locationText) {

            locationText +=
                " | ";

        }


        locationText +=
            "Taluka: " +
            taluka;

    }


    if (village) {

        if (locationText) {

            locationText +=
                " | ";

        }


        locationText +=
            "Village: " +
            village;

    }


    setText(
        "cardLocationValue",
        locationText
    );



    /* ========================================================
       DOWNLOAD DATE
    ======================================================== */

    setText(
        "cardDownloadDate",
        getTodayDate()
    );



    /* ========================================================
       LAND TABLE
    ======================================================== */

    updateBackLandTable();



    /* ========================================================
       QR
    ======================================================== */

    generateQR(
        farmerId,
        name,
        nameEnglish
    );

}



/* ============================================================
   QR CODE
============================================================ */

function generateQR(
    farmerId,
    name,
    nameEnglish
) {


    const qrBox =
        document.getElementById(
            "qrcode"
        );


    if (!qrBox) {
        return;
    }


    qrBox.innerHTML = "";


    if (!farmerId) {
        return;
    }


    const qrData =
        "Farmer ID: " +
        farmerId +
        "\nName: " +
        nameEnglish +
        "\nMarathi Name: " +
        name;



    if (
        typeof QRCode !==
        "undefined"
    ) {


        new QRCode(
            qrBox,
            {

                text:
                    qrData,

                width:
                    220,

                height:
                    220,

                colorDark:
                    "#000000",

                colorLight:
                    "#ffffff",

                correctLevel:
                    QRCode.CorrectLevel.H

            }
        );

    }

}



/* ============================================================
   PREVIEW
============================================================ */

function previewCard() {


    if (!validateFarmerForm()) {
        return;
    }


    updateCard();


    const section =
        document.getElementById(
            "previewSection"
        );


    if (section) {

        section.scrollIntoView({

            behavior:
                "smooth",

            block:
                "start"

        });

    }

}



/* ============================================================
   VALIDATION
============================================================ */

function validateFarmerForm() {


    const farmerId =
        getValue("farmerId");


    const name =
        getValue("name");


    const nameEnglish =
        getValue("nameEnglish");


    const address =
        getValue("address");



    if (!farmerId) {

        alert(
            "कृपया Farmer ID भरा."
        );


        document
            .getElementById("farmerId")
            .focus();


        return false;

    }



    if (!name) {

        alert(
            "कृपया नाव (मराठी) भरा."
        );


        document
            .getElementById("name")
            .focus();


        return false;

    }



    if (!nameEnglish) {

        alert(
            "कृपया Name (English) भरा."
        );


        document
            .getElementById("nameEnglish")
            .focus();


        return false;

    }



    if (!address) {

        alert(
            "कृपया Address भरा."
        );


        document
            .getElementById("address")
            .focus();


        return false;

    }



    return true;

}



/* ============================================================
   WAIT FOR IMAGES
============================================================ */

function waitForImages(container) {


    const images =
        container.querySelectorAll(
            "img"
        );


    const promises = [];


    images.forEach(function (img) {


        if (img.complete) {
            return;
        }


        promises.push(

            new Promise(function (resolve) {

                img.onload =
                    resolve;

                img.onerror =
                    resolve;

            })

        );

    });


    return Promise.all(
        promises
    );

}



/* ============================================================
   DOWNLOAD PDF
============================================================ */

async function downloadPDF() {


    if (!validateFarmerForm()) {
        return;
    }


    updateCard();



    if (
        typeof html2canvas ===
        "undefined"
    ) {

        alert(
            "PDF library load झालेली नाही. Internet connection तपासा आणि page refresh करा."
        );

        return;

    }



    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {

        alert(
            "PDF system load झालेला नाही. Page refresh करून पुन्हा प्रयत्न करा."
        );

        return;

    }



    const frontCard =
        document.getElementById(
            "frontCard"
        );


    const backCard =
        document.getElementById(
            "backCard"
        );


    if (!frontCard || !backCard) {

        alert(
            "Front / Back card सापडले नाही."
        );

        return;

    }



    const pdfButton =
        document.querySelector(
            ".pdf-button"
        );


    const oldText =
        pdfButton
            ? pdfButton.textContent
            : "";



    if (pdfButton) {

        pdfButton.disabled =
            true;

        pdfButton.textContent =
            "⏳ PDF तयार होत आहे...";

    }



    try {


        await waitForImages(
            frontCard
        );


        await waitForImages(
            backCard
        );



        const frontCanvas =
            await html2canvas(
                frontCard,
                {

                    scale:
                        2,

                    useCORS:
                        true,

                    allowTaint:
                        false,

                    backgroundColor:
                        "#ffffff",

                    logging:
                        false

                }
            );



        const backCanvas =
            await html2canvas(
                backCard,
                {

                    scale:
                        2,

                    useCORS:
                        true,

                    allowTaint:
                        false,

                    backgroundColor:
                        "#ffffff",

                    logging:
                        false

                }
            );



        const {
            jsPDF
        } = window.jspdf;



        const pdf =
            new jsPDF({

                orientation:
                    "landscape",

                unit:
                    "mm",

                format:
                    "a4",

                compress:
                    true

            });



        const pageWidth =
            pdf.internal.pageSize
                .getWidth();


        const pageHeight =
            pdf.internal.pageSize
                .getHeight();


        const margin =
            8;


        const gap =
            5;


        const availableWidth =
            pageWidth -
            (
                margin * 2
            ) -
            gap;


        const cardWidth =
            availableWidth / 2;



        const frontRatio =
            frontCanvas.height /
            frontCanvas.width;


        const backRatio =
            backCanvas.height /
            backCanvas.width;



        const frontHeight =
            cardWidth *
            frontRatio;


        const backHeight =
            cardWidth *
            backRatio;



        const cardHeight =
            Math.max(
                frontHeight,
                backHeight
            );



        const y =
            (
                pageHeight -
                cardHeight
            ) / 2;



        const frontData =
            frontCanvas.toDataURL(
                "image/png",
                1.0
            );


        const backData =
            backCanvas.toDataURL(
                "image/png",
                1.0
            );



        pdf.addImage(

            frontData,

            "PNG",

            margin,

            y,

            cardWidth,

            frontHeight,

            undefined,

            "FAST"

        );



        pdf.addImage(

            backData,

            "PNG",

            margin +
            cardWidth +
            gap,

            y,

            cardWidth,

            backHeight,

            undefined,

            "FAST"

        );



        const farmerId =
            getValue(
                "farmerId"
            );



        const safeId =
            farmerId
                .replace(
                    /[^a-zA-Z0-9_-]/g,
                    ""
                );



        const fileName =
            "Farmer-ID-" +
            (
                safeId ||
                "Card"
            ) +
            ".pdf";



        pdf.save(
            fileName
        );

    }


    catch (error) {

        console.error(
            "PDF Error:",
            error
        );


        alert(
            "PDF तयार करताना error आला. Browser Console तपासा."
        );

    }


    finally {

        if (pdfButton) {

            pdfButton.disabled =
                false;

            pdfButton.textContent =
                oldText;

        }

    }

}



/* ============================================================
   PRINT
============================================================ */

function printCard() {


    if (!validateFarmerForm()) {
        return;
    }


    updateCard();


    setTimeout(
        function () {

            window.print();

        },
        500
    );

}



/* ============================================================
   FORM SUBMIT
============================================================ */

const farmerForm =
    document.getElementById(
        "farmerForm"
    );


if (farmerForm) {


    farmerForm.addEventListener(
        "submit",
        function (event) {


            event.preventDefault();


            previewCard();

        }
    );

}