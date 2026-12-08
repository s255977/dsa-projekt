const timeline = document.querySelector(".paamindelser .timeline");
const progressEl = document.getElementById("progress");

// ------ GET: hent medicin for den indloggede patient ------
async function hentMedicin() {
  const res = await fetch("/api/medicin");
  return await res.json();
}

// ------ GET: hent registreringer (taget / ikke taget) ------
async function hentRegistreringer() {
  const res = await fetch("/api/registrering");
  return await res.json();
}

// ------ Vis påmindelserne på siden ------
async function visPaamindelser() {
  const medicin = await hentMedicin();
  const registreringer = await hentRegistreringer();

  timeline.innerHTML = "";

  let antalTaget = 0;
  let naesteFundet = false;

  for (const m of medicin) {
    // Find registreringen for denne medicin i arrayet (undefined hvis ingen)
    const registrering = registreringer.find((r) => r.medicin_id === m.id);

    const li = document.createElement("li");
    li.className = "reminder";

    if (registrering) {
      li.classList.add(registrering.taget ? "done" : "skipped");
      if (registrering.taget) antalTaget++;
    } else if (!naesteFundet) {
      // Første medicin uden registrering er "næste dosis"
      li.classList.add("current");
      naesteFundet = true;
    }

    if (registrering) {
      // Allerede registreret: vis status
      li.innerHTML = `
        <span class="dot"></span>
        <p class="tidspunkt">${String(m.tidspunkt).slice(0, 5)}</p>
        <h3>${m.navn}</h3>
        <p>${m.dosis}</p>
        ${registrering.taget ? '<span class="checkmark">✓</span>' : ""}
        <p class="status">${registrering.taget ? "Taget" : "Ikke taget"}</p>
      `;
    } else {
      // Ikke registreret endnu: vis knapper
      li.innerHTML = `
        <span class="dot"></span>
        <p class="tidspunkt">${String(m.tidspunkt).slice(0, 5)}</p>
        <h3>${m.navn}</h3>
        <p>${m.dosis}</p>
        <div class="actions">
          <button class="taken-button">Taget</button>
          <button class="not-taken-button">Ikke taget</button>
        </div>
      `;

      li.querySelector(".taken-button").addEventListener("click", () =>
        gemRegistrering(m.id, true),
      );
      li.querySelector(".not-taken-button").addEventListener("click", () =>
        gemRegistrering(m.id, false),
      );
    }

    timeline.appendChild(li);
  }

  // Opdater teksten over listen
  if (naesteFundet) {
    progressEl.textContent = `${antalTaget} af ${medicin.length} taget`;
  } else {
    progressEl.textContent = `Alle doser er håndteret (${antalTaget} af ${medicin.length} taget)`;
  }
}

// ------ POST: gem en registrering ------
async function gemRegistrering(medicinId, taget) {
  try {
    const res = await fetch("/api/registrering", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicin_id: medicinId,
        taget: taget,
      }),
    });

    // !res.ok fanger 400 og 500
    if (!res.ok) {
      alert("Registreringen kunne ikke gemmes");
      return;
    }

    // 201: hent igen, så ændringen vises uden genindlæsning
    visPaamindelser();
  } catch (err) {
    // catch fanger, at serveren slet ikke svarer
    alert("Der opstod en fejl");
  }
}


// Start når siden åbnes
visPaamindelser();