let scannedCodes = [];
let detectionBuffer = [];
const CONFIRMATION_COUNT = 3; // nombre de lectures consécutives pour valider

// Fonction pour parser les codes GS1-128
function parseGS1(code) {
  const regex = /\((\d{2})\)([^\(]+)/g;
  let match;
  let result = {};
  while ((match = regex.exec(code)) !== null) {
    const ai = match[1];
    const value = match[2];
    result[ai] = value;
  }
  return result;
}

// Démarrer le scan
document.getElementById("start-scan").addEventListener("click", () => {
  Quagga.init({
    inputStream: {
      type: "LiveStream",
      constraints: { facingMode: "environment" },
      target: document.querySelector("#scanner-container")
    },
    locator: { patchSize: "medium", halfSample: true },
    numOfWorkers: navigator.hardwareConcurrency || 4,
    decoder: { readers: ["code_128_reader"] },
    locate: true
  }, function(err) {
    if (err) { console.error(err); return; }
    Quagga.start();
  });

  Quagga.onDetected(result => {
    const code = result.codeResult.code;

    // Ajouter le code au buffer pour confirmation
    detectionBuffer.push(code);
    if (detectionBuffer.length > CONFIRMATION_COUNT) detectionBuffer.shift();

    const occurrences = detectionBuffer.filter(c => c === code).length;
    if (occurrences >= CONFIRMATION_COUNT && !scannedCodes.find(c => c.rawCode === code)) {
      const now = new Date().toLocaleString();
      const parsed = parseGS1(code);

      scannedCodes.push({
        rawCode: code,
        gtin: parsed['01'] || '',
        expiry: parsed['17'] || '',
        lot: parsed['10'] || '',
        date: now
      });

      updateList();
      detectionBuffer = [];
    }
  });
});

// Mettre à jour la liste affichée
function updateList() {
  const list = document.getElementById("codes-list");
  list.innerHTML = "";
  scannedCodes.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `GTIN: ${item.gtin} | Exp: ${item.expiry} | Lot: ${item.lot} | Scanné: ${item.date}`;
    list.appendChild(li);
  });
}

// Export CSV
document.getElementById("download-csv").addEventListener("click", () => {
  let csvContent = "data:text/csv;charset=utf-8,GTIN,Date péremption,Lot,Date/Heure\n" +
    scannedCodes.map(e => `${e.gtin},${e.expiry},${e.lot},${e.date}`).join("\n");

  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "codes_barres.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});


