// Hent klassen Pool fra pakken pg - bruges til at oprette forbindelse til databasen
import { Pool } from "pg";

// Opret puljen med databasen med forbindelsesstreng
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Log fejlen, hvis en forbindelse i puljen lukker uventet
pool.on("error", (err) => {
  console.error("Databasen lukkede forbindelsen:", err.message);
});

// Hent alle patienter
export async function hentPatienter() {
  const result = await pool.query(
    "SELECT id, cpr, navn FROM patients ORDER BY id",
  );
  return result.rows;
}

// Hent én patients id og navn ud fra CPR
export async function hentPatient(cpr) {
  // $1 - placeholder for CPR
  const result = await pool.query(
    "SELECT id, navn FROM patients WHERE cpr = $1",
    [cpr],
  );

  // Hvis ingen match
  if (result.rows.length === 0) {
    return null;
  }

  // Kast fejl, hvis flere patienter har samme CPR
  if (result.rows.length > 1) {
    throw new Error(`Flere patienter med cpr ${cpr}`);
  }

  // Match. Returner patientens id og navn
  return result.rows[0];
}

// Opret en ny patient, og returner patientens id, cpr og navn
export async function opretPatient(cpr, navn) {
  const result = await pool.query(
    "INSERT INTO patients (cpr, navn) VALUES ($1, $2) RETURNING id, cpr, navn",
    [cpr, navn],
  );
  return result.rows[0];
}
