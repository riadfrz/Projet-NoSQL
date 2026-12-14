// Agrégation - Exercice 3 (p. 115) : top 5 des produits les plus vendus
// (commandes « paid »). Résultat : { _id: productId, totalQuantity }.
import { withMongo, type CommandDocument } from "../../db/mongo.js";

type Result = { _id: string; totalQuantity: number };

await withMongo(async (db) => {
  const commands = db.collection<CommandDocument>("commands");

  const result = await commands
    .aggregate<Result>([
      { $match: { status: "paid" } },
      // Contrainte 1 : éclater les lignes de commande.
      { $unwind: "$lines" },
      // Contrainte 2 : regrouper par produit.
      {
        $group: {
          _id: "$lines.productId",
          totalQuantity: { $sum: "$lines.quantity" },
        },
      },
      // Contrainte 3 : du plus vendu au moins vendu
      // (_id en second critère pour un ordre stable en cas d'égalité).
      { $sort: { totalQuantity: -1, _id: 1 } },
      // Contrainte 4 : limiter à 5 résultats.
      { $limit: 5 },
    ])
    .toArray();

  console.log("=== Agrégation 3 : top 5 des produits vendus ===");
  console.log(result);
});
