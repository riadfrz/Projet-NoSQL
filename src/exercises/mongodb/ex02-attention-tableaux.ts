// Exercice 2 (p. 78-79) : attention aux tableaux.
// Produits possédant UNE variante coûtant moins de 1600 € ET ayant du stock.
import { withMongo, type ProductDocument } from "../../db/mongo.js";

await withMongo(async (db) => {
  const products = db.collection<ProductDocument>("products");

  // Piège : sans $elemMatch, chaque condition peut être satisfaite
  // par une variante différente du même produit.
  const naiveFilter = {
    "variants.price": { $lt: 1600 },
    "variants.stock": { $gt: 0 },
  };

  // Correct : $elemMatch impose que les deux conditions portent
  // sur le même élément du tableau variants.
  const correctFilter = {
    variants: {
      $elemMatch: {
        price: { $lt: 1600 },
        stock: { $gt: 0 },
      },
    },
  };

  const show = async (filter: object): Promise<string[]> => {
    const docs = await products
      .find(filter)
      .project<Pick<ProductDocument, "_id" | "name" | "variants">>({ name: 1, variants: 1 })
      .sort({ _id: 1 })
      .toArray();
    console.table(
      docs.map((p) => ({
        _id: p._id,
        name: p.name,
        variants: (p.variants ?? [])
          .map((v) => `${v.color} ${v.price}€ stock=${v.stock}`)
          .join(" | "),
      })),
    );
    return docs.map((p) => p._id);
  };

  console.log("=== Exercice 2 : attention aux tableaux ===");
  console.log("\n1) Requête naïve (incorrecte) :", JSON.stringify(naiveFilter));
  const naiveIds = await show(naiveFilter);

  console.log("\n2) Requête corrigée avec $elemMatch :", JSON.stringify(correctFilter));
  const correctIds = await show(correctFilter);

  // Produits renvoyés à tort par la requête naïve : les conditions
  // y sont satisfaites par deux variantes différentes.
  const falsePositives = naiveIds.filter((id) => !correctIds.includes(id));
  console.log(
    "\nFaux positifs de la requête naïve :",
    falsePositives.length > 0 ? falsePositives.join(", ") : "aucun",
  );
});
