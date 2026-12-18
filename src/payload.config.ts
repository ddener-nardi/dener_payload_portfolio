import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import sharp from "sharp";
import { Media, Pages, Projects, Users } from "./cms/collections";
import { SiteSettings } from "./cms/globals";
import { migrations } from "./migrations";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseURL = process.env.DATABASE_URL;
const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
const appURL = process.env.NEXT_PUBLIC_SERVER_URL;
const onVercel = process.env.VERCEL === "1";
const dockerRuntime = process.env.PORTFOLIO_DOCKER_RUNTIME === "1";
const runMigrations =
  dockerRuntime && process.env.PORTFOLIO_RUN_MIGRATIONS !== "0";

if (onVercel || dockerRuntime) {
  const missing = [
    ["DATABASE_URL", databaseURL],
    ["PAYLOAD_SECRET", process.env.PAYLOAD_SECRET],
    ...(onVercel ? [["BLOB_READ_WRITE_TOKEN", blobToken]] : []),
    ["NEXT_PUBLIC_SERVER_URL", appURL],
  ].filter(([, value]) => !value?.trim());
  if (missing.length)
    throw new Error(
      `Missing production environment variables: ${missing.map(([name]) => name).join(", ")}`,
    );
}

const serverURL = new URL(appURL || "http://localhost:3000").origin;
const localDatabase =
  databaseURL &&
  ["localhost", "127.0.0.1", "[::1]"].includes(new URL(databaseURL).hostname);
if (dockerRuntime) sharp.concurrency(1);
export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "",
  serverURL,
  cors: [serverURL],
  csrf: [serverURL],
  admin: {
    user: "users",
    meta: { titleSuffix: "— Dener Nardi" },
    importMap: { baseDir: dirname },
  },
  collections: [Users, Media, Projects, Pages],
  globals: [SiteSettings],
  db: postgresAdapter({
    ...(runMigrations ? { prodMigrations: migrations } : {}),
    disableCreateDatabase: dockerRuntime || !localDatabase,
    push:
      !onVercel &&
      !dockerRuntime &&
      process.env.NODE_ENV !== "production" &&
      Boolean(localDatabase),
    pool: {
      connectionString: databaseURL,
      connectionTimeoutMillis: 10000,
      max: dockerRuntime ? 3 : 5,
      idleTimeoutMillis: 5000,
    },
  }),
  plugins: [
    vercelBlobStorage({
      access: "public",
      alwaysInsertFields: true,
      clientUploads: true,
      collections: { media: true },
      enabled: Boolean(blobToken),
      token: blobToken,
    }),
  ],
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
