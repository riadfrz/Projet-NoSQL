// Exercice (p. 93) : créer et utiliser un index sur "categories.id".
import type { Document } from "mongodb";
import { withMongo, type ProductDocument } from "../../db/mongo.js";

// Récupère récursivement les noms d'étapes du plan gagnant (ex. FETCH > IXSCAN).
function collectStages(plan: Document | undefined): string[] {
  if (!plan) return [];
  const node = plan.queryPlan ?? plan; // MongoDB 8 peut encapsuler le plan dans queryPlan
  const children: Document[] = [
    ...(node.inputStage ? [node.inputStage] : []),
    ...(node.inputStages ?? []),
  ];
  return [node.stage, ...children.flatMap(collectStages)].filter(Boolean);
}

await withMongo(async (db) => {
  const products = db.collection<ProductDocument>("products");
  const filter = { "categories.id": "accessories" };

  const explainQuery = async (label: string) => {
    const plan = await products.find(filter).explain("executionStats");
    const stats = plan.executionStats;
    console.log(`\n${label}`);
    console.table({
      stages: collectStages(plan.queryPlanner.winningPlan).join(" > "),
      totalDocsExamined: stats.totalDocsExamined,
      totalKeysExamined: stats.totalKeysExamined,
      nReturned: stats.nReturned,
    });
  };

  console.log("=== Exercice : créer et utiliser un index ===");

  // État de départ connu : on supprime l'index s'il existe déjà.
  const indexName = "categories.id_1";
  if (await products.indexExists(indexName)) {
    await products.dropIndex(indexName);
  }
  await explainQuery("Sans index (attendu : COLLSCAN)");

  // 1. Créer un index sur le champ utilisé par le filtre.
  const created = await products.createIndex({ "categories.id": 1 });
  console.log(`\nIndex créé : ${created}`);

  // 2. Relancer la recherche.
  const result = await products.find(filter).project({ name: 1 }).toArray();
  console.log("Produits trouvés :", result.map((p) => p._id).join(", "));

  // 3. Vérifier avec explain() que MongoDB utilise l'index.
  await explainQuery("Avec index (attendu : IXSCAN)");
});
