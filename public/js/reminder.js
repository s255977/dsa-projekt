const timeline = document.querySelector(".paamindelser .timeline");
const progressEl = document.getElementById("progress");

async function hentMedicin() {
  const [medicin, registreringer] = await Promise.all([
    fetch("/api/medicin").then((r) => r.json()),
    fetch("/api/registrering").then((r) => r.json()),
  ]);

  const status = new Map(registreringer.map((r) => [r.medicin_id, r.taget]));
  const antalTaget = medicin.filter((m) => status.get(m.id) === true).length;
  const naeste = medicin.find((m) => !status.has(m.id));

  timeline.innerHTML = "";
  for (const m of medicin) {
    const registreret = status.has(m.id);
    const taget = status.get(m.id);

    const li = document.createElement("li");
    li.className = "reminder";
    if (registreret) li.classList.add(taget ? "done" : "skipped");
    if (m === naeste) li.classList.add("current");

    li.innerHTML = `
      <span class="dot"></span>
      <div class="reminder-content">
        <p class="tidspunkt">${String(m.tidspunkt).slice(0, 5)}</p>
        <h3>${m.navn}</h3>
        <p>${m.dosis}</p>
        ${
          registreret
            ? `${taget ? `<span class="checkmark">✓</span>` : ""}
               <p class="status">${taget ? "Taget" : "Ikke taget"}</p>`
            : `<div class="actions">
                 <button class="taken-button" data-id="${m.id}" data-taget="true">Taget</button>
                 <button class="not-taken-button" data-id="${m.id}" data-taget="false">Ikke taget</button>
               </div>`
        }
      </div>
    `;
    timeline.appendChild(li);
  }

  progressEl.textContent = naeste
    ? `${antalTaget} af ${medicin.length} taget`
    : `Alle doser er håndteret (${antalTaget} af ${medicin.length} taget)`;
}

timeline.addEventListener("click", async (event) => {
  const knap = event.target.closest("button[data-id]");
  if (!knap) return;

  try {
    const res = await fetch("/api/registrering", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicin_id: Number(knap.dataset.id),
        taget: knap.dataset.taget === "true",
      }),
    });
    if (!res.ok) throw new Error();
    hentMedicin();
  } catch (err) {
    alert("Registreringen kunne ikke gemmes");
  }
});

hentMedicin();