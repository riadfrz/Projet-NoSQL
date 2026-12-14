# Exercices NoSQL – Marketplace

Projet individuel – ESGI, cours « Bases de données NoSQL » (M. Campani), 2026-2027.

Ce dépôt contient la réalisation de **l'ensemble des exercices** identifiés dans le support de cours, autour du fil rouge du cours : une **marketplace** (produits, catégories, clients, commandes, lignes de commande, stock).

## Stack technique

| Outil | Version | Rôle |
|---|---|---|
| Node.js | 24 | exécution des scripts |
| TypeScript / tsx | 7.0.2 / 4.23.13 | langage et exécution directe des fichiers `.ts` |
| Docker Compose | v2 | lancement des bases |
| PostgreSQL | `postgres:18-alpine` | baseline relationnelle (driver `postgres` 3.4.9) |
| MongoDB | `mongo:8.0-noble` | base documents (driver officiel `mongodb` 7.6.0) |
| Valkey | `valkey/valkey:9.1.2-alpine` | clé / valeur, Pub/Sub, Streams (`@valkey/valkey-glide` 2.5.1) |

Les images, versions de bibliothèques, identifiants et noms de bases sont ceux du support de cours. Aucun ORM ni framework n'est utilisé.

## Structure du projet

```
.
├─ compose.yml                     # PostgreSQL, MongoDB, Valkey (+ services Node du cours)
├─ package.json / package-lock.json
├─ tsconfig.json
├─ database/
│  ├─ postgres/
│  │  ├─ 01-schema.sql             # tables du cours
│  │  └─ 02-seed.sql               # données du cours
│  └─ mongo/
│     └─ 01-seed.js                # collections products, customers, commands
└─ src/
   ├─ main.ts                      # test de connexion aux 3 bases (exemples du cours)
   ├─ db/                          # utilitaires de connexion
   │  ├─ postgres.ts
   │  ├─ mongo.ts                  # + types ProductDocument / CommandDocument
   │  └─ valkey.ts
   └─ exercises/
      ├─ mongodb/                  # exercices 1 à 7
      └─ valkey/                   # exercices 8 à 10
```

## Prérequis

- Node.js 24 et npm
- Docker et Docker Compose v2 (Docker Desktop démarré)

Les bases sont exposées sur la machine hôte avec un **port décalé de +1** afin d'éviter les conflits avec une installation locale existante :

| Base | Port hôte | Port dans le réseau Compose |
|---|---|---|
| PostgreSQL | 5433 | 5432 |
| MongoDB | 27018 | 27017 |
| Valkey | 6380 | 6379 |

Les URL de connexion peuvent être surchargées par les variables d'environnement du cours : `POSTGRES_URL`, `MONGO_URL`, `VALKEY_HOST` (+ `VALKEY_PORT`).

## Installation et démarrage

```bash
# 1. Installer les dépendances
npm install

# 2. Démarrer les trois bases (attend qu'elles soient opérationnelles)
docker compose up -d --wait

# 3. Vérifier la connexion aux trois bases
npm run dev
```

Au **premier démarrage**, PostgreSQL et MongoDB exécutent automatiquement les scripts de `database/` (`docker-entrypoint-initdb.d`). Valkey n'a pas de fichier d'initialisation (comme dans le cours).

### (Ré)initialiser les données

```bash
npm run seed
```

Cette commande rejoue les scripts d'initialisation dans les conteneurs (tables et collections recréées) et vide Valkey (`FLUSHDB`). Elle peut être lancée à tout moment pour revenir au jeu de données initial.

## Exécuter les exercices

```bash
npm run ex1     # un exercice (ex1 … ex10)
npm run all     # tous les exercices, à la suite
npm run typecheck   # vérification TypeScript (tsc --noEmit)
```

Les exercices sont **rejouables** : ils ne corrompent pas le jeu de données (état restauré ou recréé à chaque exécution).

### Variante : exécution dans le conteneur Node du cours

Les services `node-installer` et `app` du support de cours sont conservés (profil `app`). `node_modules` y est stocké dans un volume dédié pour ne pas entrer en conflit avec l'installation de la machine hôte.

```bash
docker compose run --rm app npm run all   # ou npm run ex1, npm run dev…
```

## Tableau des exercices

| # | Exercice | Page | Fichier | Commande |
|---|---|---|---|---|
| 1 | MongoDB – Rechercher dans un document | 77 | [ex01-rechercher-document.ts](src/exercises/mongodb/ex01-rechercher-document.ts) | `npm run ex1` |
| 2 | MongoDB – Attention aux tableaux | 78-79 | [ex02-attention-tableaux.ts](src/exercises/mongodb/ex02-attention-tableaux.ts) | `npm run ex2` |
| 3 | MongoDB – Modifier un document imbriqué | 80 | [ex03-modifier-document-imbrique.ts](src/exercises/mongodb/ex03-modifier-document-imbrique.ts) | `npm run ex3` |
| 4 | MongoDB – Créer et utiliser un index | 93 | [ex04-index.ts](src/exercises/mongodb/ex04-index.ts) | `npm run ex4` |
| 5 | Agrégation – Filtrer et projeter | 113 | [ex05-filtrer-projeter.ts](src/exercises/mongodb/ex05-filtrer-projeter.ts) | `npm run ex5` |
| 6 | Agrégation – Chiffre d'affaires par catégorie | 114 | [ex06-ca-par-categorie.ts](src/exercises/mongodb/ex06-ca-par-categorie.ts) | `npm run ex6` |
| 7 | Agrégation – Top produits vendus | 115 | [ex07-top-produits.ts](src/exercises/mongodb/ex07-top-produits.ts) | `npm run ex7` |
| 8 | Valkey – Choisir une structure | 158 | [ex08-choisir-structure.ts](src/exercises/valkey/ex08-choisir-structure.ts) | `npm run ex8` |
| 9 | Valkey – Notification simple (Pub/Sub) | 195 | [ex09-pubsub-notification.ts](src/exercises/valkey/ex09-pubsub-notification.ts) | `npm run ex9` |
| 10 | Valkey – Écrire et lire un Stream | 208 | [ex10-stream.ts](src/exercises/valkey/ex10-stream.ts) | `npm run ex10` |

## Jeu de données

- **PostgreSQL** : schéma et données strictement identiques au support de cours.
- **MongoDB** (base `marketplace`) :
  - `products` : les produits du cours (`product-1` à `product-4`) complétés par 3 produits. Champs : `_id`, `name`, `description`, `price`, `categories[{ id, name }]`, `stock { quantity, reserved, warehouse }` et, pour certains, `variants[{ color, price, stock }]`.
  - `customers` : 3 clients (`customer-1` à `customer-3`).
  - `commands` : 7 commandes (`paid`, `pending`, `cancelled`, dates avant et après le 2026-09-01). Chaque ligne a la forme utilisée dans la partie agrégation du cours (`productId`, `categoryId`, `quantity`, `unitPrice`), plus un snapshot `productName`.

Les documents ajoutés servent uniquement à rendre les résultats démonstratifs : un produit `accessories` avec peu de stock (exercice 1), un piège sur les variantes (exercice 2), des commandes exclues par statut ou par date (exercices 5 à 7).

## Solutions et réponses

### Exercice 1 – Rechercher dans un document (p. 77)

```ts
products.find({
  "categories.id": "accessories",
  "stock.quantity": { $gte: 20 },
});
```

La notation par point permet de filtrer dans le tableau `categories` (il suffit qu'un élément ait `id = "accessories"`) et dans le sous-document `stock`. « Au moins 20 » se traduit par `$gte` (20 inclus).
Résultat : `product-2` (50), `product-3` (30), `product-4` (20). `product-5` (stock 5) est exclu.

### Exercice 2 – Attention aux tableaux (p. 78-79)

La requête naïve `{ "variants.price": { $lt: 1600 }, "variants.stock": { $gt: 0 } }` est **incorrecte** : sur un tableau, chaque condition peut être satisfaite par un **élément différent**. `product-1` remonte à tort : sa variante *black* coûte 1499 € mais n'a pas de stock, et sa variante *silver* a du stock mais coûte 1899 €.

La solution consiste à utiliser `$elemMatch`, qui impose que **toutes les conditions portent sur le même élément** :

```ts
products.find({
  variants: { $elemMatch: { price: { $lt: 1600 }, stock: { $gt: 0 } } },
});
```

Le script exécute les deux requêtes et calcule les faux positifs de la version naïve.

### Exercice 3 – Modifier un document imbriqué (p. 80)

**Quel sera le document obtenu ?** `$set: { stock: { quantity: 8 } }` **remplace tout le sous-document** `stock` :

```js
{ _id: "product-1", stock: { quantity: 8 } }   // reserved et warehouse sont perdus
```

**Correction** : cibler uniquement le champ imbriqué avec la notation par point :

```ts
await collection.updateOne(
  { _id: "product-1" },
  { $set: { "stock.quantity": 8 } },
);
// => { _id: "product-1", stock: { quantity: 8, reserved: 3, warehouse: "PAR" } }
```

Le script démontre les deux cas sur la vraie base, puis restaure le stock d'origine.

### Exercice 4 – Créer et utiliser un index (p. 93)

1. `products.createIndex({ "categories.id": 1 })` (index multiclé, car `categories` est un tableau).
2. La recherche `find({ "categories.id": "accessories" })` est relancée.
3. `explain("executionStats")` montre le changement de plan :

| | Sans index | Avec index |
|---|---|---|
| Étapes | `COLLSCAN` | `FETCH > IXSCAN` |
| totalDocsExamined | 7 (toute la collection) | 4 |
| totalKeysExamined | 0 | 4 |
| nReturned | 4 | 4 |

Avec l'index, MongoDB n'examine plus que les documents correspondants. Le script supprime l'index au début de chaque exécution pour toujours montrer l'état « avant ». Un index a aussi un coût (espace disque, écritures plus lentes) : on n'indexe que les accès importants.

### Agrégation 1 – Filtrer et projeter (p. 113)

`$match` (`status: "paid"`, `createdAt >= 2026-09-01`) placé **en premier** pour réduire les documents traités, puis `$project` : `commandId: "$_id"`, `customerId: "$customer.id"`, `linesCount: { $size: "$lines" }`, `_id: 0`.
Résultat : `command-1`, `command-3`, `command-6`, `command-7`. `command-4` (payée le 20/08), `command-2` (pending) et `command-5` (cancelled) sont exclues.

### Agrégation 2 – Chiffre d'affaires par catégorie (p. 114)

`$match paid` → `$unwind "$lines"` → `$project lineTotal = quantity × unitPrice` → `$group { _id: "$categoryId", revenue: { $sum: "$lineTotal" } }` → `$sort`.
Résultat : `computers` 2198, `accessories` 1381, `ergonomics` 386.

### Agrégation 3 – Top produits vendus (p. 115)

`$match paid` → `$unwind "$lines"` (éclater) → `$group` par `lines.productId` avec `$sum` des quantités (regrouper) → `$sort { totalQuantity: -1 }` (trier) → `$limit 5` (limiter).
Un second critère de tri `_id: 1` rend l'ordre déterministe en cas d'égalité.
Résultat : `product-6` (6), `product-2` (4), `product-3` (4), `product-5` (3), `product-4` (2).

### Exercice Valkey – Choisir une structure (p. 158)

| # | Besoin | Structure | Justification | Clé de démonstration |
|---|---|---|---|---|
| 1 | Nombre de vues d'un produit | **String** | valeur numérique unique, `INCR` / `INCRBY` atomiques côté serveur | `counter:product:1:views` |
| 2 | Champs d'une session utilisateur | **Hash** (+ `EXPIRE`) | plusieurs champs sous une clé, lecture et mise à jour champ par champ (`HGET` / `HSET`) ; TTL naturel pour une session | `session:abc` |
| 3 | 20 derniers produits consultés | **List** | l'ordre d'insertion compte : `LPUSH` puis `LTRIM 0 19` pour garder une taille bornée, `LRANGE 0 -1` pour lire | `recent:products:customer:1` |
| 4 | Savoir si un utilisateur est connecté | **Set** | appartenance sans doublon, test en O(1) avec `SISMEMBER` (une String avec TTL par utilisateur serait une alternative pour une présence qui expire) | `online:users` |
| 5 | Classer les produits les plus consultés | **Sorted Set** | le score sert au classement, `ZINCRBY` à chaque vue, `ZRANGE … REV` pour le top | `leaderboard:products:views` |
| 6 | Mettre en cache une fiche produit complète | **String (JSON)** avec TTL | la fiche est lue et réécrite en bloc : un `GET` et un `JSON.parse` suffisent, et `SET … EX` borne la durée de vie. Un Hash est préférable si l'on modifie souvent un champ isolé | `cache:product:1` |

Le script crée chaque structure, affiche son contenu et vérifie son type avec `TYPE`, puis supprime les clés de démonstration.

### Exercice Valkey – Notification simple / Pub/Sub (p. 195)

Le subscriber est créé avec `pubsubSubscriptions` et un callback qui affiche `message.channel` puis `message.message`. Il s'abonne avec `subscribe(new Set(["notifications"]), 5000)`. Un second client (le publisher) exécute `publish("hello", "notifications")`.
Sortie attendue et obtenue :

```
notifications
hello
```

Pour une exécution automatisée, le script attend la réception du message (avec un délai maximum de 5 s), se désabonne puis ferme les deux clients : le processus se termine seul. Le subscriber est abonné **avant** la publication, car Pub/Sub ne conserve pas les messages.

### Exercice Valkey – Écrire et lire un Stream (p. 208)

Deux `XADD` sur `stream:events` (`type = product.updated`, `productId = product:1` puis `product:2`), puis `XREAD` depuis `0-0` et affichage du résultat brut. Le stream est supprimé au début de chaque exécution pour retrouver exactement deux entrées.
Remarque : avec `@valkey/valkey-glide` 2.5.1, `value` est un objet `{ id: [[champ, valeur], …] }` et non un tableau comme dans la représentation simplifiée du cours. Le script affiche donc aussi une lecture lisible :

```
<id> : product.updated product:1
<id> : product.updated product:2
```

## Choix et adaptations

- **Ports hôtes décalés** (5433 / 27018 / 6380) et **healthchecks** ajoutés au `compose.yml` du cours, pour éviter les conflits de ports et permettre `docker compose up --wait`.
- `01-schema.sql` commence par des `DROP TABLE IF EXISTS` et `01-seed.js` par des `drop()`, afin que `npm run seed` soit rejouable.
- Les exercices sont exécutés depuis la machine hôte (scripts npm), avec la variante conteneur `app` du cours conservée.
- `set(..., { expiry: { type: TimeUnit.Seconds, count: 60 } })` : `TimeUnit.Seconds` vaut `"EX"`. La forme littérale du cours n'est pas acceptée par le typage strict de GLIDE 2.5.1.
- `@types/node` est ajouté en dépendance de développement pour le typage (`process`, `node:util`).

## Arrêter et réinitialiser l'environnement

```bash
docker compose down          # arrêter les conteneurs (données conservées)
docker compose down -v       # arrêter et supprimer les volumes (données effacées)
docker compose up -d --wait  # redémarrer : les scripts d'initialisation sont rejoués
```
