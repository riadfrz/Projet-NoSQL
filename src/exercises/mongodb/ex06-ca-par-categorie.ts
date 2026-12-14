// Agrégation - Exercice 2 (p. 114) : chiffre d'affaires par catégorie
// pour les commandes « paid ». Résultat : { _id: categoryId, revenue }.
import { withMongo, type CommandDocument } from "../../db/mongo.js";

type Result = { _id: string; revenue: number };

await withMongo(async (db) => {
  const commands = db.collection<CommandDocument>("commands");

  const result = await commands
    .aggregate<Result>([
      { $match: { status: "paid" } },
      // Un document par ligne de commande.
      { $unwind: "$lines" },
      // Montant de chaque ligne : quantity * unitPrice.
      {
        $project: {
          categoryId: "$lines.categoryId",
          lineTotal: { $multiply: ["$lines.quantity", "$lines.unitPrice"] },
        },
      },
      // Somme des montants par catégorie.
      {
        $group: {
          _id: "$categoryId",
          revenue: { $sum: "$lineTotal" },
        },
      },
      { $sort: { revenue: -1 } },
    ])
    .toArray();

  console.log("=== Agrégation 2 : chiffre d'affaires par catégorie ===");
  console.log(result);
});
