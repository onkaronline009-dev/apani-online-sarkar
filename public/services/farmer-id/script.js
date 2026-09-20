/* =========================================================
   FARMER ID CARD SCRIPT
========================================================= */

document.addEventListener("DOMContentLoaded", function(){

    const $ = id => document.getElementById(id);

    /* =====================================================
       LIVE TEXT UPDATE
    ===================================================== */

    const fields = [
        ["name","showName"],
        ["gender","showGender"],
        ["dob","showDob"],
        ["caste","showCaste"],
        ["areaType","showArea"],
        ["aadhaar","showAadhaar"],
        ["farmerId","showFarmerId"],
        ["address","showAddress"]
    ];

    fields.forEach(function(pair){

        const input = $(pair[0]);
        const output = $(pair[1]);

        if(!input || !output) return;

        input.addEventListener("input", function(){
            output.textContent = input.value;
        });

        output.textContent = input.value;
    });


    /* =====================================================
       PHOTO
    ===================================================== */

    $("photo").addEventListener("change", function(e){

        const file = e.target.files[0];

        if(!file) return;

        const reader = new FileReader();

        reader.onload = function(event){

            $("cardPhoto").src = event.target.result;

        };

        reader.readAsDataURL(file);

    });


    /* =====================================================
       QR CODE
    ===================================================== */

    function createQR(){

        const qr = $("qrcode");

        qr.innerHTML = "";

        const farmerId =
            $("farmerId").value.trim();

        const aadhaar =
            $("aadhaar").value.trim();

        const name =
            $("name").value.trim();

        const qrText =
            "Farmer ID: " +
            farmerId +
            "\nName: " +
            name +
            "\nAadhaar: " +
            aadhaar;

        new QRCode(qr,{
            text:qrText,
            width:82,
            height:82,
            correctLevel:QRCode.CorrectLevel.M
        });
    }

    createQR();


    ["farmerId","aadhaar","name"].forEach(function(id){

        $(id).addEventListener("input",createQR);

    });


    /* =====================================================
       LAND
    ===================================================== */

    const lands = $("lands");

    function updateLandTable(){

        const table =
            $("landTable");

        table.innerHTML = "";

        const rows =
            document.querySelectorAll(".land-row");

        rows.forEach(function(row){

            const khata =
                row.querySelector(".khata").value.trim();

            const khasra =
                row.querySelector(".khasra").value.trim();

            const area =
                row.querySelector(".landArea").value.trim();

            const tr =
                document.createElement("tr");

            tr.innerHTML = `
                <td>${escapeHtml(khata)}</td>
                <td>${escapeHtml(khasra)}</td>
                <td>${escapeHtml(area)}</td>
            `;

            table.appendChild(tr);

        });

    }


    function escapeHtml(value){

        return String(value)
            .replace(/&/g,"&amp;")
            .replace(/</g,"&lt;")
            .replace(/>/g,"&gt;")
            .replace(/"/g,"&quot;")
            .replace(/'/g,"&#039;");

    }


    function attachLandEvents(row){

        row.querySelectorAll("input")
            .forEach(function(input){

                input.addEventListener(
                    "input",
                    updateLandTable
                );

            });


        const remove =
            row.querySelector(".removeLand");

        remove.addEventListener(
            "click",
            function(){

                const allRows =
                    document.querySelectorAll(".land-row");

                if(allRows.length <= 1){

                    row.querySelectorAll("input")
                        .forEach(function(input){
                            input.value = "";
                        });

                }else{

                    row.remove();

                }

                updateLandTable();

            }
        );

    }


    document
        .querySelectorAll(".land-row")
        .forEach(attachLandEvents);


    $("addLand").addEventListener(
        "click",
        function(){

            const row =
                document.createElement("div");

            row.className =
                "land-row";

            row.innerHTML = `

                <input
                    class="khata"
                    placeholder="Khata">

                <input
                    class="khasra"
                    placeholder="Khasra">

                <input
                    class="landArea"
                    placeholder="Area">

                <button
                    type="button"
                    class="removeLand">
                    ×
                </button>

            `;

            lands.appendChild(row);

            attachLandEvents(row);

            updateLandTable();

        }
    );


    updateLandTable();


    /* =====================================================
       PDF DOWNLOAD
    ===================================================== */

    $("downloadBtn").addEventListener(
        "click",
        downloadPDF
    );


    async function downloadPDF(){

        const message =
            $("message");

        message.style.color =
            "#087b2c";

        message.textContent =
            "PDF तयार होत आहे... कृपया थांबा.";


        try{

            /* ---------------------------------------------
               पहिले wallet/service payment
            --------------------------------------------- */

            const response =
                await fetch(
                    "/api/service/use",
                    {
                        method:"POST",

                        headers:{
                            "Content-Type":
                                "application/json"
                        },

                        body:JSON.stringify({
                            service:"farmer-id"
                        })
                    }
                );


            const result =
                await response.json();


            if(!response.ok || !result.success){

                if(result.loginRequired){

                    message.style.color =
                        "red";

                    message.textContent =
                        "कृपया आधी Login करा.";

                    setTimeout(function(){

                        window.location.href =
                            "/login/";

                    },1000);

                    return;
                }

                throw new Error(
                    result.message ||
                    "Service payment failed."
                );

            }


            /* ---------------------------------------------
               QR पुन्हा तयार
            --------------------------------------------- */

            createQR();


            /* ---------------------------------------------
               PDF Card
            --------------------------------------------- */

            const sheet =
                $("cardSheet");


            const canvas =
                await html2canvas(
                    sheet,
                    {
                        scale:3,
                        useCORS:true,
                        allowTaint:true,
                        backgroundColor:"#ffffff"
                    }
                );


            const imgData =
                canvas.toDataURL(
                    "image/jpeg",
                    0.95
                );


            const {
                jsPDF
            } = window.jspdf;


            /*
              दोन कार्ड एकत्र landscape PDF
            */

            const pdf =
                new jsPDF({
                    orientation:"landscape",
                    unit:"mm",
                    format:"a4"
                });


            const pageWidth =
                pdf.internal.pageSize.getWidth();

            const pageHeight =
                pdf.internal.pageSize.getHeight();


            const margin =
                10;

            const maxWidth =
                pageWidth -
                margin * 2;

            const maxHeight =
                pageHeight -
                margin * 2;


            const ratio =
                canvas.width /
                canvas.height;


            let width =
                maxWidth;

            let height =
                width / ratio;


            if(height > maxHeight){

                height =
                    maxHeight;

                width =
                    height * ratio;

            }


            const x =
                (pageWidth - width) / 2;

            const y =
                (pageHeight - height) / 2;


            pdf.addImage(
                imgData,
                "JPEG",
                x,
                y,
                width,
                height
            );


            pdf.save(
                "Farmer-ID-Card.pdf"
            );


            message.style.color =
                "#087b2c";

            message.textContent =
                "PDF Download झाला. " +
                result.deducted +
                " Points deduct झाले.";


        }catch(error){

            console.error(
                "FARMER PDF ERROR:",
                error
            );

            message.style.color =
                "red";

            message.textContent =
                error.message ||
                "PDF तयार करताना error आला.";
                

        }

    }

});