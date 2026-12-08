// Referencer til HTML-elementer i DOM'en
const medicinForm = document.getElementById("opret-medicin");
const tabel = document.getElementById("medicin-liste");
const medicinFejl = document.getElementById("fejl");
const ok = document.getElementById("ok");
const gemKnap = document.querySelector(".medicin-button");

// Oversæt interval_dage (1, 2, 7) til tekst i tabellen
const intervalTekst = {
  1: "Hver dag",
  2: "Hver anden dag",
  7: "Én gang om ugen",
};

// Hent medicin og vis den i tabellen (GET - standard for fetch)
async function hentMedicin() {
  const res = await fetch("/api/medicin");

  // Status 401 = ikke logget ind --> login-side
  if (res.status === 401) {
    location.href = "index.html";
    return;
  }

  if (!res.ok) return; // Stop, hvis serveren svarer med fejl
  const medicin = await res.json(); // JSON --> JS-array med objekter

  tabel.innerHTML = ""; // Tøm tabellen, så rækkerne ikke vises to gange

  for (const m of medicin) {
    // Lav rækken og de fire celler
    const row = document.createElement("tr");
    const navn = document.createElement("td");
    const dosis = document.createElement("td");
    const tidspunkt = document.createElement("td");
    const interval = document.createElement("td");

    // textContent viser teksten som tekst, ikke som HTML (beskytter mod XSS)
    navn.textContent = m.navn;
    dosis.textContent = m.dosis;
    tidspunkt.textContent = m.tidspunkt.slice(0, 5); // fx 07:45 i stedet for 07:45:00
    interval.textContent = intervalTekst[m.interval_dage];

    // Sæt cellerne ind i rækken, og rækken ind i tabellen
    row.append(navn, dosis, tidspunkt, interval);
    tabel.append(row);
  }
}

// Opret medicin ved "Gem" (POST)
medicinForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Siden må ikke genindlæses
  medicinFejl.hidden = true;
  ok.hidden = true;
  gemKnap.disabled = true; // Disable knap, indtil svaret er modtaget

  try {
    // Send den nye medicin til serveren som JSON
    const res = await fetch("/api/medicin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        navn: document.getElementById("medicin").value,
        dosis: document.getElementById("dosis").value,
        tidspunkt: document.getElementById("tidspunkt").value,
        interval_dage: Number(document.getElementById("interval").value),
      }),
    });

    // Status 401 = ikke logget ind --> login-side
    if (res.status === 401) {
      location.href = "index.html";
      return;
    }

    // Hvis serveren svarer med fejl, vis fejlbesked
    if (!res.ok) {
      medicinFejl.hidden = false;
      return;
    }

    ok.hidden = false; // Vis "Gemt."
    medicinForm.reset();
    hentMedicin();
  } catch {
    medicinFejl.hidden = false;
  } finally {
    gemKnap.disabled = false; // Kører altid til sidst, så knappen virker igen efter svaret
  }
});

hentMedicin();
