// Exercice (p. 195) : notification simple avec Pub/Sub.
// 1. créer un subscriber  2. s'abonner à « notifications »  3. afficher chaque message
// 4. créer un publisher   5. publier « hello »
import type { GlideClient, PubSubMsg } from "@valkey/valkey-glide";
import { createValkeyClient } from "../../db/valkey.js";

const CHANNEL = "notifications";
const TIMEOUT_MS = 5000;

let subscriber: GlideClient | undefined;
let publisher: GlideClient | undefined;

try {
  // Promesse résolue à la réception du message : permet au script de se terminer
  // proprement au lieu d'écouter indéfiniment (exécution automatisée).
  let onMessage!: () => void;
  const received = new Promise<void>((resolve) => (onMessage = resolve));

  // 3. Le callback affiche le canal puis le message reçu.
  const callback = (message: PubSubMsg, _context: unknown) => {
    console.log(String(message.channel));
    console.log(String(message.message));
    onMessage();
  };

  // 1. Subscriber : client configuré pour recevoir des messages.
  subscriber = await createValkeyClient({
    pubsubSubscriptions: {
      channelsAndPatterns: {},
      callback,
      context: null,
    },
  });

  // 2. Abonnement au canal (5000 ms d'attente maximum).
  await subscriber.subscribe(new Set([CHANNEL]), TIMEOUT_MS);

  // 4. Publisher : client classique.
  publisher = await createValkeyClient();

  // 5. Publication de « hello » (message, canal).
  const receivers = await publisher.publish("hello", CHANNEL);

  // Attente du message, avec un délai maximum pour ne jamais bloquer.
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("aucun message reçu dans le délai imparti")), TIMEOUT_MS);
  });
  await Promise.race([received, timeout]).finally(() => clearTimeout(timer));
  console.log(`(publish a retourné ${receivers} : nombre d'abonnements ayant reçu le message)`);

  await subscriber.unsubscribe(new Set([CHANNEL]), TIMEOUT_MS);
} catch (error) {
  console.error("Erreur Pub/Sub :", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  // Fermeture des deux clients : le processus peut se terminer.
  subscriber?.close();
  publisher?.close();
}
