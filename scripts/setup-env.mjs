import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env")) {
  const password = randomBytes(24).toString("hex");
  writeFileSync(
    ".env",
    `PAYLOAD_SECRET=${randomBytes(48).toString("hex")}\nDATABASE_URL=postgresql://dener:${password}@127.0.0.1:5437/dener_portfolio\nPOSTGRES_USER=dener\nPOSTGRES_PASSWORD=${password}\nPOSTGRES_DB=dener_portfolio\nNEXT_PUBLIC_SERVER_URL=http://localhost:3000\n`,
    { mode: 0o600 },
  );
  console.log(
    "Ambiente local criado com segredos aleatórios. Não versione .env.",
  );
} else console.log("Ambiente local existente preservado.");
