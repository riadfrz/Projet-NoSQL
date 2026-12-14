import { MongoClient, type Db } from "mongodb";

// Par défaut : MongoDB exposé par Docker Compose sur le port 27018 de l'hôte.
export const MONGO_URL =
  process.env.MONGO_URL ??
  "mongodb://root:password@localhost:27018/marketplace?authSource=admin";

// Types des documents (mêmes noms de champs que le support de cours).
export type ProductDocument = {
  _id: string;
  name: string;
  description: string;
  price: number;
  categories: { id: string; name: string }[];
  stock: { quantity: number; reserved?: number; warehouse?: string };
  variants?: { color: string; price: number; stock: number }[];
};

export type CommandDocument = {
  _id: string;
  customer: { id: string; name: string; country: string };
  status: "pending" | "paid" | "cancelled";
  createdAt: Date;
  lines: {
    productId: string;
    productName: string;
    categoryId: string;
    quantity: number;
    unitPrice: number;
  }[];
};

/**
 * Ouvre une connexion MongoDB, exécute `run` puis ferme toujours la connexion.
 * En cas d'erreur, le message est affiché et le code de sortie vaut 1.
 */
export async function withMongo(run: (db: Db) => Promise<void>): Promise<void> {
  const client = new MongoClient(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    await run(client.db("marketplace"));
  } catch (error) {
    console.error("Erreur MongoDB :", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}
