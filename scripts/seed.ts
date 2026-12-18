import { getPayload } from "payload";
import config from "../src/payload.config";
import { seedPortfolio } from "../src/lib/seed-portfolio";

const payload = await getPayload({ config });
try {
  await seedPortfolio(payload);
} finally {
  await payload.destroy();
}
process.exit(0);
