// Exercice 3 (p. 80) : modifier un document imbriqué.
// On veut uniquement passer stock.quantity à 8 pour product-1.
import { withMongo, type ProductDocument } from "../../db/mongo.js";

await withMongo(async (db) => {
  const products = db.collection<ProductDocument>("products");
  const filter = { _id: "product-1" };
  const showStock = async (label: string) => {
    const doc = await products.findOne(filter, { projection: { stock: 1 } });
    console.log(label, JSON.stringify(doc));
  };

  console.log("=== Exercice 3 : modifier un document imbriqué ===");
  // On mémorise le stock d'origine pour le restaurer à la fin (exercice rejouable).
  const original = await products.findOne(filter);
  if (!original) {
    throw new Error("product-1 introuvable : lancez d'abord `npm run seed`.");
  }
  const initialStock = original.stock;
  await showStock("Document initial      :");

  try {
    // 1) Requête proposée par le développeur :
    // $set sur "stock" REMPLACE tout le sous-document.
    await products.updateOne(filter, { $set: { stock: { quantity: 8 } } });
    await showStock("Après requête fautive :");
    console.log("-> reserved et warehouse ont été perdus.\n");

    // Restauration avant la version corrigée.
    await products.updateOne(filter, { $set: { stock: initialStock } });

    // 2) Requête corrigée : notation par point,
    // seul le champ stock.quantity est modifié.
    const result = await products.updateOne(filter, { $set: { "stock.quantity": 8 } });
    console.log("modifiedCount :", result.modifiedCount);
    await showStock("Après requête corrigée:");
    console.log("-> quantity vaut 8, reserved et warehouse sont conservés.");
  } finally {
    // On remet le jeu de données dans son état initial.
    await products.updateOne(filter, { $set: { stock: initialStock } });
    console.log("\n(Stock de product-1 restauré à l'état initial.)");
  }
});
