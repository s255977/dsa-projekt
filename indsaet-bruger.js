// --- Indsæt bruger (Safiya) ---

// Henter miljøvariabler fra .env
import "dotenv/config";

// Importerer PostgreSQL
import { Pool } from "pg";

// Opretter forbindelse til Neon-databasen
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Testbrugerens brugernavn og hashede adgangskode
const brugernavn = "nancy";
const hash = "$2b$10$yt8.9u8q/JcWVBeTq1ZpsutV6PVgVc1udTU4W.cpE3CWLWL8kGbca";

try {
  // Indsætter brugeren og den hashede adgangskode i brugertabellen
  await pool.query(
    `INSERT INTO brugere (brugernavn, password_hash)
     VALUES ($1, $2)`,
    [brugernavn, hash]
  );

  // Bekræfter, at brugeren er oprettet
  console.log("Testbrugeren er gemt i Neon!");

} catch (err) {
  // Viser en fejlbesked i terminalen
  console.error("Fejl:", err.message);

} finally {
  // Lukker forbindelsen til databasen
  await pool.end();
}