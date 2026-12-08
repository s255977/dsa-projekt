// --- Hent patienter (Safiya) ---

// Importerer PostgreSQL
const { Pool } = require("pg");

// Opretter forbindelse til Neon-databasen
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Asynkron funktion, der henter data fra databasen
async function main() {

  // Henter alle patienters CPR-numre og navne sorteret efter ID
  const alle = await pool.query("SELECT cpr, navn FROM patients ORDER BY id");

  // Viser alle patienterne i terminalen
  console.log(alle.rows);

  // Henter navnet på en bestemt patient ud fra CPR-nummer
  const max = await pool.query("SELECT navn FROM patients WHERE cpr = $1", [
    "0107729995",
  ]);

  // Viser resultatet i terminalen
  console.log(max.rows);

  // Lukker forbindelsen til databasen
  await pool.end();
}

// Kalder funktionen
main();