import postgres from "postgres";

// Par défaut : PostgreSQL exposé par Docker Compose sur le port 5433 de l'hôte.
// Dans le conteneur `app`, POSTGRES_URL pointe vers le service `postgres`.
export const POSTGRES_URL =
  process.env.POSTGRES_URL ?? "postgres://user:password@localhost:5433/marketplace";

export function createPostgresClient() {
  return postgres(POSTGRES_URL);
}
