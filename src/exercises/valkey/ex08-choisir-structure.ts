// Exercice (p. 158) : choisir une structure Valkey pour chaque besoin.
// Chaque choix est justifié (voir README) puis démontré avec de vraies commandes.
import { TimeUnit } from "@valkey/valkey-glide";
import { withValkey } from "../../db/valkey.js";

const KEYS = [
  "counter:product:1:views",
  "session:abc",
  "recent:products:customer:1",
  "online:users",
  "leaderboard:products:views",
  "cache:product:1",
];

await withValkey(async (valkey) => {
  // Exercice rejouable : on repart de clés vides.
  await valkey.del(KEYS);
  console.log("=== Exercice : choisir une structure ===");

  // 1. Nombre de vues d'un produit -> String + INCR (compteur atomique).
  await valkey.incr("counter:product:1:views");
  await valkey.incrBy("counter:product:1:views", 10);
  console.log("\n1) String (INCR)      :", await valkey.get("counter:product:1:views"));

  // 2. Champs d'une session -> Hash (lecture/mise à jour champ par champ) + TTL.
  await valkey.hset("session:abc", { userId: "user:1", cartId: "cart:customer:1", locale: "fr-FR" });
  await valkey.expire("session:abc", 1800);
  console.log("2) Hash (HSET)        :", await valkey.hgetall("session:abc"), "TTL =", await valkey.ttl("session:abc"));

  // 3. 20 derniers produits consultés -> List : LPUSH + LTRIM 0 19.
  for (let i = 1; i <= 25; i++) {
    await valkey.lpush("recent:products:customer:1", [`product:${i}`]);
    await valkey.ltrim("recent:products:customer:1", 0, 19);
  }
  const recent = await valkey.lrange("recent:products:customer:1", 0, -1);
  console.log(`3) List (LPUSH/LTRIM) : ${recent.length} éléments, du plus récent au plus ancien :`, recent.join(", "));

  // 4. Utilisateur connecté ? -> Set + SISMEMBER (appartenance, sans doublon).
  await valkey.sadd("online:users", ["user:1", "user:2", "user:1"]);
  console.log(
    "4) Set (SISMEMBER)    : user:1 connecté ?", await valkey.sismember("online:users", "user:1"),
    "| user:3 connecté ?", await valkey.sismember("online:users", "user:3"),
  );

  // 5. Produits les plus consultés -> Sorted Set + ZINCRBY (classement par score).
  const views: [string, number][] = [["product:1", 120], ["product:2", 42], ["product:3", 980]];
  for (const [member, count] of views) {
    await valkey.zincrby("leaderboard:products:views", count, member);
  }
  const top = await valkey.zrangeWithScores("leaderboard:products:views", { start: 0, end: 9 }, { reverse: true });
  console.log("5) Sorted Set (ZINCRBY):", top);

  // 6. Fiche produit complète en cache -> String JSON avec expiration (SET ... EX).
  const product = { id: "product-1", name: "Laptop Pro 14", price: 1499, categories: ["computers"], stock: 12 };
  await valkey.set("cache:product:1", JSON.stringify(product), { expiry: { type: TimeUnit.Seconds, count: 60 } }); // SET ... EX 60
  const cached = await valkey.get("cache:product:1");
  console.log("6) String JSON (SET EX):", JSON.parse(String(cached)), "TTL =", await valkey.ttl("cache:product:1"));

  // Types réels vérifiés avec la commande TYPE.
  console.log("\nTypes Valkey (commande TYPE) :");
  for (const key of KEYS) {
    console.log(`  ${key.padEnd(30)} -> ${await valkey.type(key)}`);
  }

  // Nettoyage : ces clés de démonstration ne polluent pas la base.
  await valkey.del(KEYS);
});
