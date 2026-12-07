// --- brugere.js (Safiya) ---

// Importerer PostgreSQL
import { Pool } from "pg";

// Opretter forbindelse til Neon-databasen
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Håndterer fejl i databaseforbindelsen
pool.on("error", (err) => {
  console.error("Databasen lukkede forbindelsen:", err.message);
});

// Finder brugeren i databasen ud fra brugernavnet
export async function findBruger(brugernavn) {

  // Henter brugerens ID, brugernavn og hashede adgangskode
  const result = await pool.query(
    "SELECT id, brugernavn, password_hash FROM brugere WHERE brugernavn = $1",
    [brugernavn]
  );

  // Returnerer den fundne bruger
  return result.rows[0];
}