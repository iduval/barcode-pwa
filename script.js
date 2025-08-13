let scannedCodes = [];

document.getElementById("start-scan").addEventListener("click", () => {
  Quagga.init({
    inputStream: {
      type: "LiveStream",
      constraints: {
        facingMode: "environment"
      },
      target: document.querySelector("#scanner-container")
    },
    decoder: {
      readers: ["code_128_reader", "ean_reader", "ean_8_reader", "upc_reader"]
    }
  }, function(err) {
    if (err) {
      console.error(err);
      return;
    }
    Quagga.start();
  });

  Quagga.onDetected(function(result) {
    let code = result.codeResult.code;
    if (!scannedCodes.find(item => item.code === code)) {
      let now = new Date().toLocaleString();
      scannedCodes.push({ code, date: now });
      updateList();
    }
  });
});

function updateList() {
  let list = document.getElementById("codes-list");
  list.innerHTML = "";
  scannedCodes.forEach(item => {
    let li = document.createElement("li");
    li.textContent = `${item.code} - ${item.date}`;
    list.appendChild(li);
  });
}

document.getElementById("download-csv").addEventListener("click", () => {
  let csvContent = "data:text/csv;charset=utf-8,Code-barres,Date/Heure\n" +
    scannedCodes.map(e => `${e.code},${e.date}`).join("\n");

  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "codes_barres.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
