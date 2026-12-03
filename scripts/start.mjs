// Démarre le serveur de production autonome (après « npm run build »).
// Variables utiles : PORT (défaut 3000), HOSTNAME (défaut 0.0.0.0), KASAAF_DB_PATH.
import { resolve } from "node:path";
process.env.KASAAF_DB_PATH ||= resolve("data/kasaaf.sqlite");
process.env.NODE_NO_WARNINGS ||= "1";
await import(resolve(".next/standalone/server.js"));
