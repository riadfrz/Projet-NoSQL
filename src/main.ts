// Point d'entrée du cours (npm run dev) : vérifie que les trois bases répondent.
import { createPostgresClient } from "./db/postgres.js";
import { withMongo } from "./db/mongo.js";
import { withValkey } from "./db/valkey.js";

// PostgreSQL : premier produit (exemple du cours).
const sql = createPostgresClient();
try {
  const [product] = await sql`
    SELECT *
    FROM products
    LIMIT 1
  `;
  console.log("PostgreSQL :", product);
} catch (error) {
  console.error("Erreur PostgreSQL :", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql.end();
}

// MongoDB : premier produit (exemple du cours).
await withMongo(async (db) => {
  const product = await db.collection("products").findOne();
  console.log("MongoDB :", product);
});

// Valkey : écriture puis lecture directe par clé (exemple du cours).
await withValkey(async (valkey) => {
  await valkey.hset("product:1", {
    id: "product-1",
    name: "Laptop Pro 14",
    price: "1499",
  });
  console.log("Valkey :", await valkey.hgetall("product:1"));
  await valkey.del(["product:1"]);
});
