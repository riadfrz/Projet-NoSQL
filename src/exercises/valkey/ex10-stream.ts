// Exercice (p. 208) : écrire et lire un Stream.
// 1. ajouter deux événements dans stream:events  2. champs type et productId
// 3. lire depuis 0-0                             4. afficher le résultat brut
import { inspect } from "node:util";
import { withValkey } from "../../db/valkey.js";

const STREAM_KEY = "stream:events";

await withValkey(async (valkey) => {
  // Exercice rejouable : on supprime le stream pour retrouver exactement deux entrées.
  await valkey.del([STREAM_KEY]);

  // 1 et 2. XADD : Valkey génère l'id de chaque entrée.
  for (const productId of ["product:1", "product:2"]) {
    const id = await valkey.xadd(STREAM_KEY, [
      ["type", "product.updated"],
      ["productId", productId],
    ]);
    console.log("XADD ->", id);
  }

  // 3. XREAD depuis le début du stream.
  const result = await valkey.xread({ [STREAM_KEY]: "0-0" });

  // 4. Résultat brut.
  console.log("\nRésultat brut de XREAD :");
  console.log(inspect(result, { depth: null, colors: false }));

  // Lecture simplifiée : « type productId » pour chaque entrée.
  // Avec GLIDE 2.5, stream.value associe chaque id à ses paires [champ, valeur].
  console.log("\nÉvénements lus :");
  for (const stream of result ?? []) {
    for (const [id, pairs] of Object.entries(stream.value)) {
      const fields = Object.fromEntries(pairs.map(([field, value]) => [String(field), String(value)]));
      console.log(`  ${id} : ${fields.type} ${fields.productId}`);
    }
  }
});
