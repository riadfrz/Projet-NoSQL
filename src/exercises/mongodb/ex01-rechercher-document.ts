// Exercice 1 (p. 77) : rechercher dans un document.
// Produits de la catégorie « accessories » ayant au moins 20 unités en stock.
import { withMongo, type ProductDocument } from "../../db/mongo.js";

await withMongo(async (db) => {
  const products = db.collection<ProductDocument>("products");

  // Notation par point : "categories.id" traverse le tableau categories,
  // "stock.quantity" cible le champ du sous-document stock.
  const filter = {
    "categories.id": "accessories",
    "stock.quantity": { $gte: 20 },
  };

  const result = await products
    .find(filter)
    .project<{ _id: string; name: string; stock: { quantity: number } }>({
      name: 1,
      "stock.quantity": 1,
    })
    .sort({ _id: 1 })
    .toArray();

  console.log("=== Exercice 1 : rechercher dans un document ===");
  console.log("Filtre :", JSON.stringify(filter));
  console.table(
    result.map((p) => ({ _id: p._id, name: p.name, stock: p.stock.quantity })),
  );
});
