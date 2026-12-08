// Hent klassen Pool fra pakken pg - bruges til at oprette forbindelse til databasen
import { Pool } from "pg";

// Opret puljen med databasen med forbindelsesstreng
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Log fejlen, hvis en forbindelse i puljen lukker uventet
pool.on("error", (err) => {
  console.error("Databasen lukkede forbindelsen:", err.message);
});

// --- Hent al medicin for en bestemt patient ---
export async function hentMedicin(patient_id) {
  const result = await pool.query(
    "SELECT id, patient_id, navn, dosis, tidspunkt, interval_dage, start_dato::text AS start_dato FROM medicin WHERE patient_id = $1 ORDER BY id",
    [patient_id],
  );
  return result.rows;
}

// --- Opret ny medicin ---
export async function opretMedicin(
  patient_id,
  navn,
  dosis,
  tidspunkt,
  interval_dage,
) {
  const result = await pool.query(
    "INSERT INTO medicin (patient_id, navn, dosis, tidspunkt, interval_dage) VALUES ($1, $2, $3, $4, $5) RETURNING id, patient_id, navn, dosis, tidspunkt, interval_dage, start_dato::text AS start_dato",
    [patient_id, navn, dosis, tidspunkt, interval_dage],
  );
  return result.rows[0];
}
