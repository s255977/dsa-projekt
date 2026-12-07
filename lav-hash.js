// --- hash.js (Safiya) ---

// Importerer bcrypt til hashing af adgangskoder
import bcrypt from "bcryptjs";

// Testbrugerens adgangskode
const password = "hemmelig123";

// Genererer en hash af adgangskoden med en cost factor på 10
const hash = await bcrypt.hash(password, 10);

// Viser den genererede hash i terminalen
console.log(hash);


