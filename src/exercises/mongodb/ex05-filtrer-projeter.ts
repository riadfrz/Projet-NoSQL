// Agrégation - Exercice 1 (p. 113) : filtrer et projeter.
// Commandes « paid » créées depuis le 2026-09-01,
// résultat : { commandId, customerId, linesCount }.
import { withMongo, type CommandDocument } from "../../db/mongo.js";

type Result = { commandId: string; customerId: string; linesCount: number };

await withMongo(async (db) => {
  const commands = db.collection<CommandDocument>("commands");

  const result = await commands
    .aggregate<Result>([
      // $match en premier : moins de documents pour les étapes suivantes.
      {
        $match: {
          status: "paid",
          createdAt: { $gte: new Date("2026-09-01") },
        },
      },
      // $project : on ne garde que la forme demandée.
      {
        $project: {
          _id: 0,
          commandId: "$_id",
          customerId: "$customer.id",
          linesCount: { $size: "$lines" },
        },
      },
      { $sort: { commandId: 1 } },
    ])
    .toArray();

  console.log("=== Agrégation 1 : filtrer et projeter ===");
  console.log(result);
});
