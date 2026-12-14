import { GlideClient, type GlideClientConfiguration } from "@valkey/valkey-glide";

// Par défaut : Valkey exposé par Docker Compose sur le port 6380 de l'hôte.
export const VALKEY_HOST = process.env.VALKEY_HOST ?? "localhost";
export const VALKEY_PORT = Number(process.env.VALKEY_PORT ?? 6380);

export function createValkeyClient(
  options: Partial<GlideClientConfiguration> = {},
): Promise<GlideClient> {
  return GlideClient.createClient({
    addresses: [{ host: VALKEY_HOST, port: VALKEY_PORT }],
    requestTimeout: 5000,
    ...options,
  });
}

/**
 * Ouvre un client Valkey, exécute `run` puis ferme toujours le client.
 */
export async function withValkey(run: (valkey: GlideClient) => Promise<void>): Promise<void> {
  let valkey: GlideClient | undefined;
  try {
    valkey = await createValkeyClient();
    await run(valkey);
  } catch (error) {
    console.error("Erreur Valkey :", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    valkey?.close();
  }
}
